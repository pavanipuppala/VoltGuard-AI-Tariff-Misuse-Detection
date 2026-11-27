import sys
import re

file_path = r"p:\AI-Powered Tariff Misuse Detection System\AI_Tariff_Misuse_Detection_APTRANSCO\backend\app.py"
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Update imports
content = content.replace(
"""    authenticate_user, get_all_users, add_user, delete_user, change_user_password,
    log_action, get_audit_trail, get_login_history
)""", 
"""    authenticate_user, get_all_users, add_user, delete_user, change_user_password,
    log_action, get_audit_trail, get_login_history,
    log_prediction, get_consumer_history, get_recent_high_risk, get_daily_summary,
    add_consumer_note, get_consumer_notes
)""")

# 2. Update /predict
predict_repl = """        log_action(username, role, 'Single Prediction', f"Checked consumer {data.get('consumer_id', 'N/A')} - Result: {result['prediction']} ({fraud_prob}%)")

        log_prediction(
            result['consumer_id'], data['tariff_category'], float(data['monthly_units']),
            float(data['connection_load_kw']), fraud_prob, result['risk_level'], result['prediction']
        )

        return jsonify(result)"""
content = content.replace("""        log_action(username, role, 'Single Prediction', f"Checked consumer {data.get('consumer_id', 'N/A')} - Result: {result['prediction']} ({fraud_prob}%)")\n\n        return jsonify(result)""", predict_repl)


# 3. Update /predict-bulk
bulk_repl = """                'LOW'
                )
            })

            log_prediction(
                consumer.get('consumer_id', 'N/A'), consumer['tariff_category'], float(consumer['monthly_units']),
                float(consumer['connection_load_kw']), fraud_prob, 
                'HIGH' if fraud_prob >= 70 else 'MEDIUM' if fraud_prob >= 40 else 'LOW',
                'FRAUD' if prediction == 1 else 'LEGITIMATE'
            )"""
content = content.replace("""                'LOW'\n                )\n            })""", bulk_repl)


# 4. Update /api/bulk-predict
csv_repl = """            # Format results for frontend table & charts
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
            )"""
content = content.replace("""            # Format results for frontend table & charts\n            results.append({\n                'consumer_id': row.get('consumer_id', f'ROW-{index+1}'),\n                'category': row['tariff_category'],\n                'district': row.get('district', 'Unknown'),\n                'units': row['monthly_units'],\n                'connection_load_kw': row['connection_load_kw'],\n                'morning_pct': row['usage_morning'],\n                'afternoon_pct': row['usage_afternoon'],\n                'evening_pct': row['usage_evening'],\n                'night_pct': row['usage_night'],\n                'seasonal_variation': row['seasonal_variation'],\n                'bill_amount': row['bill_amount'],\n                'fraud_probability': fraud_prob,\n                'risk_level': risk_level,\n                'status': status_pred\n            })""", csv_repl)


# 5. Append New Endpoints
new_endpoints = """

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
"""

if "Feature 7 & 8" not in content:
    content = re.sub(r"if __name__ == '__main__':[\s\S]*", "", content)
    content += new_endpoints

with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)

print("Backend endpoints updated successfully!")
