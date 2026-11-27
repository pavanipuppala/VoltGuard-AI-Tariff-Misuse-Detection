import os
import re

def update_app_py(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    new_content = content

    # 1. ensure pandas and send_file are imported
    if "import pandas as pd" not in new_content:
        new_content = re.sub(
            r'import numpy as np',
            'import numpy as np\nimport pandas as pd\nfrom flask import send_file',
            new_content
        )

    # 2. Add /api/bulk-predict and /api/download-bulk-report
    bulk_api_code = """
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
            
            # Format results for frontend table
            results.append({
                'consumer_id': row.get('consumer_id', f'ROW-{index+1}'),
                'category': row['tariff_category'],
                'units': row['monthly_units'],
                'evening_pct': row['usage_evening'],
                'night_pct': row['usage_night'],
                'fraud_probability': fraud_prob,
                'risk_level': risk_level,
                'status': status_pred
            })
            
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

"""

    if "/api/bulk-predict" not in new_content:
        # insert before # ── Run ──
        new_content = new_content.replace("# ── Run ───────────────────────────────────────────────────", bulk_api_code + "\n# ── Run ───────────────────────────────────────────────────")

    if new_content != content:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Updated app.py in: {file_path}")

if __name__ == '__main__':
    target = r'p:\AI-Powered Tariff Misuse Detection System\AI_Tariff_Misuse_Detection_APTRANSCO\backend\app.py'
    update_app_py(target)
