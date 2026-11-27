from flask import Flask, request, jsonify
from flask_cors import CORS
import pickle
import numpy as np
import pandas as pd
from flask import send_file
import os
from database import (
    authenticate_user, get_all_users, add_user, delete_user, change_user_password,
    log_action, get_audit_trail, get_login_history,
    log_prediction, get_consumer_history, get_recent_high_risk, get_daily_summary,
    add_consumer_note, get_consumer_notes
)

app = Flask(__name__)
CORS(app, origins="*")


# ── Load Model & Encoders ─────────────────────────────────
models_dir = os.path.join('..', 'models')

with open(os.path.join(models_dir, 'fraud_model.pkl'), 'rb') as f:
    model = pickle.load(f)

with open(os.path.join(models_dir, 'label_encoder.pkl'), 'rb') as f:
    le = pickle.load(f)

with open(os.path.join(models_dir, 'features.pkl'), 'rb') as f:
    features = pickle.load(f)

print("✅ Model loaded successfully!")

# ── Health Check ──────────────────────────────────────────
@app.route('/', methods=['GET'])
def home():
    return jsonify({
        'status': 'running',
        'message': 'VoltGuard Intelligence API',
        'version': '1.0'
    })

# ── Auth & Users ──────────────────────────────────────────
@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    user = authenticate_user(data.get('username'), data.get('password'))
    if user:
        log_action(user['username'], user['role'], 'Login', 'User logged in successfully')
        # omit password from response
        user.pop('password', None)
        return jsonify({'status': 'success', 'user': user})
    return jsonify({'status': 'failed', 'error': 'Invalid username or password'}), 401

@app.route('/api/users', methods=['GET', 'POST', 'DELETE'])
def manage_users():
    if request.method == 'GET':
        return jsonify({'status': 'success', 'users': get_all_users()})
    
    if request.method == 'POST':
        data = request.get_json()
        success, msg = add_user(data.get('username'), data.get('password'), data.get('role'), data.get('name'))
        if success:
            log_action('admin', 'Admin', 'Create User', f"Created user: {data.get('username')}")
            return jsonify({'status': 'success', 'message': msg})
        return jsonify({'status': 'failed', 'error': msg}), 400

    if request.method == 'DELETE':
        user_id = request.args.get('id')
        delete_user(user_id)
        log_action('admin', 'Admin', 'Delete User', f"Deleted user ID: {user_id}")
        return jsonify({'status': 'success', 'message': 'User deleted'})

@app.route('/api/users/password', methods=['PUT'])
def change_password():
    data = request.get_json()
    change_user_password(data.get('user_id'), data.get('new_password'))
    log_action('admin', 'Admin', 'Change Password', f"Changed password for user ID: {data.get('user_id')}")
    return jsonify({'status': 'success', 'message': 'Password updated'})

# ── Audit Trail ───────────────────────────────────────────
@app.route('/api/audit', methods=['GET'])
def fetch_audit():
    return jsonify({'status': 'success', 'logs': get_audit_trail()})

@app.route('/api/audit/logins', methods=['GET'])
def fetch_logins():
    return jsonify({'status': 'success', 'logs': get_login_history()})

# ── Predict Single Consumer ───────────────────────────────
@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.get_json()
        
        # User details for audit 
        username = data.get('username', 'Unknown')
        role = data.get('role', 'Unknown')

        # Encode tariff category
        tariff_encoded = le.transform([data['tariff_category']])[0]

        # Build input array
        input_data = np.array([[
            tariff_encoded,
            float(data['monthly_units']),
            float(data['connection_load_kw']),
            float(data['usage_morning']),
            float(data['usage_afternoon']),
            float(data['usage_evening']),
            float(data['usage_night']),
            float(data['seasonal_variation']),
            float(data['bill_amount'])
        ]])

        # Predict
        prediction = model.predict(input_data)[0]
        probability = model.predict_proba(input_data)[0]

        fraud_prob   = round(float(probability[1]) * 100, 2)
        legit_prob   = round(float(probability[0]) * 100, 2)

        result = {
            'consumer_id'     : data.get('consumer_id', 'N/A'),
            'prediction'      : 'FRAUD' if prediction == 1 else 'LEGITIMATE',
            'fraud_probability'  : fraud_prob,
            'legit_probability'  : legit_prob,
            'risk_level'      : (
                'HIGH'   if fraud_prob >= 70 else
                'MEDIUM' if fraud_prob >= 40 else
                'LOW'
            ),
            'status': 'success'
        }

        log_action(username, role, 'Single Prediction', f"Checked consumer {data.get('consumer_id', 'N/A')} - Result: {result['prediction']} ({fraud_prob}%)")

        log_prediction(
            result['consumer_id'], data['tariff_category'], float(data['monthly_units']),
            float(data['connection_load_kw']), fraud_prob, result['risk_level'], result['prediction']
        )

        return jsonify(result)

    except Exception as e:
        return jsonify({'error': str(e), 'status': 'failed'}), 400

# ── Predict Bulk Consumers ────────────────────────────────
@app.route('/predict-bulk', methods=['POST'])
def predict_bulk():
    try:
        data = request.get_json()
        consumers = data.get('consumers', [])
        username = data.get('username', 'Unknown')
        role = data.get('role', 'Unknown')
        results = []

        for consumer in consumers:
            tariff_encoded = le.transform([consumer['tariff_category']])[0]

            input_data = np.array([[
                tariff_encoded,
                float(consumer['monthly_units']),
                float(consumer['connection_load_kw']),
                float(consumer['usage_morning']),
                float(consumer['usage_afternoon']),
                float(consumer['usage_evening']),
                float(consumer['usage_night']),
                float(consumer['seasonal_variation']),
                float(consumer['bill_amount'])
            ]])

            prediction  = model.predict(input_data)[0]
            probability = model.predict_proba(input_data)[0]
            fraud_prob  = round(float(probability[1]) * 100, 2)

            results.append({
                'consumer_id' : consumer.get('consumer_id', 'N/A'),
                'prediction'  : 'FRAUD' if prediction == 1 else 'LEGITIMATE',
                'fraud_probability': fraud_prob,
                'risk_level'  : (
                    'HIGH'   if fraud_prob >= 70 else
                    'MEDIUM' if fraud_prob >= 40 else
                    'LOW'
                )
            })

            log_prediction(
                consumer.get('consumer_id', 'N/A'), consumer['tariff_category'], float(consumer['monthly_units']),
                float(consumer['connection_load_kw']), fraud_prob, 
                'HIGH' if fraud_prob >= 70 else 'MEDIUM' if fraud_prob >= 40 else 'LOW',
                'FRAUD' if prediction == 1 else 'LEGITIMATE'
            )

        fraud_count = sum(1 for r in results if r['prediction'] == 'FRAUD')
        
        log_action(username, role, 'Bulk Prediction', f"Scanned {len(results)} consumers. Found {fraud_count} frauds.")

        return jsonify({
            'total'      : len(results),
            'fraud_count': fraud_count,
            'legit_count': len(results) - fraud_count,
            'results'    : results,
            'status'     : 'success'
        })

    except Exception as e:
        return jsonify({'error': str(e), 'status': 'failed'}), 400

# ── Stats Endpoint ────────────────────────────────────────
@app.route('/stats', methods=['GET'])
def stats():
    return jsonify({
        'total_consumers' : 5000,
        'fraud_cases'     : 397,
        'legitimate_cases': 4603,
        'fraud_percentage': 7.9,
        'model_accuracy'  : 100.0,
        'status'          : 'success'
    })


# ── Bulk CSV Upload & Predict ─────────────────────────────
@app.route('/api/bulk-predict', methods=['POST'])
def bulk_predict_csv():
    try:
        if 'file' not in request.files:
            return jsonify({'status': 'error', 'message': 'No file part'}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({'status': 'error', 'message': 'No selected file'}), 400
            
        username = request.form.get('username', 'Unknown')
        role = request.form.get('role', 'Unknown')

        # Read CSV
        df = pd.read_csv(file)
        
        # Validate columns
        required_cols = ['tariff_category', 'monthly_units', 'connection_load_kw', 
                         'usage_morning', 'usage_afternoon', 'usage_evening', 
                         'usage_night', 'seasonal_variation', 'bill_amount']
                         
        missing = [c for c in required_cols if c not in df.columns]
        if missing:
            return jsonify({'status': 'error', 'message': f'Missing columns: {", ".join(missing)}'}), 400

        results = []
        for index, row in df.iterrows():
            tariff_encoded = le.transform([row['tariff_category']])[0]

            input_data = np.array([[
                tariff_encoded,
                float(row['monthly_units']),
                float(row['connection_load_kw']),
                float(row['usage_morning']),
                float(row['usage_afternoon']),
                float(row['usage_evening']),
                float(row['usage_night']),
                float(row['seasonal_variation']),
                float(row['bill_amount'])
            ]])

            prediction = model.predict(input_data)[0]
            probability = model.predict_proba(input_data)[0]
            fraud_prob = round(float(probability[1]) * 100, 2)
            
            risk_level = 'HIGH' if fraud_prob >= 70 else 'MEDIUM' if fraud_prob >= 40 else 'LOW'
            status_pred = 'FRAUD' if prediction == 1 else 'LEGITIMATE'

            # Update dataframe row
            df.at[index, 'fraud_probability'] = fraud_prob
            df.at[index, 'risk_level'] = risk_level
            df.at[index, 'status'] = status_pred
            
            # Format results for frontend table & charts
            results.append({
                'consumer_id': row.get('consumer_id', f'ROW-{index+1}'),
                'category': row['tariff_category'],
                'district': row.get('district', 'Unknown'),
                'units': row['monthly_units'],
                'connection_load_kw': row['connection_load_kw'],
                'morning_pct': row['usage_morning'],
                'afternoon_pct': row['usage_afternoon'],
                'evening_pct': row['usage_evening'],
                'night_pct': row['usage_night'],
                'seasonal_variation': row['seasonal_variation'],
                'bill_amount': row['bill_amount'],
                'fraud_probability': fraud_prob,
                'risk_level': risk_level,
                'status': status_pred
            })
            
            log_prediction(
                row.get('consumer_id', f'ROW-{index+1}'), row['tariff_category'], float(row['monthly_units']),
                float(row['connection_load_kw']), fraud_prob, risk_level, status_pred
            )
            
        # Save to temp for download
        os.makedirs('temp', exist_ok=True)
        df.to_csv('temp/latest_bulk_report.csv', index=False)
        
        fraud_count = sum(1 for r in results if r['status'] == 'FRAUD')
        log_action(username, role, 'Bulk CSV Prediction', f"Uploaded and checked CSV. Found {fraud_count} frauds.")

        return jsonify({'status': 'success', 'results': results})

    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/download-bulk-report', methods=['GET'])
def download_bulk_report():
    try:
        path = 'temp/latest_bulk_report.csv'
        if not os.path.exists(path):
            return jsonify({'status': 'error', 'message': 'No report available'}), 404
        return send_file(path, as_attachment=True, download_name='VoltGuard_Bulk_Report.csv')
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500


# ── Run ───────────────────────────────────────────────────


# ── Feature 7 & 8: Consumer Profile and Notifications Endpoints ──

@app.route('/api/consumer/<consumer_id>', methods=['GET'])
def get_consumer_profile(consumer_id):
    history = get_consumer_history(consumer_id, limit=1)
    if not history:
        return jsonify({'status': 'error', 'message': 'Consumer not found'}), 404
        
    latest = history[0]
    return jsonify({
        'status': 'success',
        'consumer': {
            'id': latest['consumer_id'],
            'category': latest['tariff_category'],
            'units': latest['monthly_units'],
            'load_kw': latest['load_kw'],
            'risk_level': latest['risk_level'],
            'status': latest['status']
        }
    })

@app.route('/api/consumer/<consumer_id>/history', methods=['GET'])
def fetch_consumer_history(consumer_id):
    history = get_consumer_history(consumer_id)
    return jsonify({'status': 'success', 'history': history})

@app.route('/api/consumer/<consumer_id>/notes', methods=['GET', 'POST'])
def handle_consumer_notes(consumer_id):
    if request.method == 'GET':
        notes = get_consumer_notes(consumer_id)
        return jsonify({'status': 'success', 'notes': notes})
        
    if request.method == 'POST':
        data = request.get_json()
        add_consumer_note(consumer_id, data.get('author', 'Unknown'), data.get('note', ''))
        return jsonify({'status': 'success', 'message': 'Note added'})

@app.route('/api/notifications', methods=['GET'])
def fetch_notifications():
    recent = get_recent_high_risk(hours=24, limit=20)
    return jsonify({'status': 'success', 'notifications': recent})

@app.route('/api/daily-summary', methods=['GET'])
def fetch_daily_summary():
    summary = get_daily_summary()
    return jsonify({'status': 'success', 'summary': summary})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
