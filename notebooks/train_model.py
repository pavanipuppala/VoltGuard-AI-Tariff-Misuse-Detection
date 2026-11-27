import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import os
import pickle
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import (
    accuracy_score, precision_score,
    recall_score, f1_score,
    confusion_matrix, classification_report
)

# ── Load Dataset ──────────────────────────────────────────
df = pd.read_csv(os.path.join('..', 'dataset', 'consumer_data.csv'))
print("✅ Dataset Loaded!")

# ── Encode tariff_category ────────────────────────────────
le = LabelEncoder()
df['tariff_encoded'] = le.fit_transform(df['tariff_category'])
print(f"Categories: {dict(zip(le.classes_, le.transform(le.classes_)))}")

# ── Features & Target ─────────────────────────────────────
features = [
    'tariff_encoded',
    'monthly_units',
    'connection_load_kw',
    'usage_morning',
    'usage_afternoon',
    'usage_evening',
    'usage_night',
    'seasonal_variation',
    'bill_amount'
]

X = df[features]
y = df['is_fraud']

print(f"\n✅ Features selected: {len(features)}")
print(f"X shape: {X.shape}")
print(f"y shape: {y.shape}")

# ── Train Test Split ──────────────────────────────────────
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)
print(f"\n✅ Train size: {X_train.shape[0]}")
print(f"✅ Test size : {X_test.shape[0]}")

# ── Train Model ───────────────────────────────────────────
print("\n⏳ Training Random Forest Model...")
model = RandomForestClassifier(
    n_estimators=100,
    max_depth=10,
    random_state=42,
    class_weight='balanced'
)
model.fit(X_train, y_train)
print("✅ Model Training Complete!")

# ── Predictions ───────────────────────────────────────────
y_pred = model.predict(X_test)

# ── Metrics ───────────────────────────────────────────────
accuracy  = accuracy_score(y_test, y_pred)
precision = precision_score(y_test, y_pred)
recall    = recall_score(y_test, y_pred)
f1        = f1_score(y_test, y_pred)

print("\n" + "="*50)
print("📊 MODEL PERFORMANCE")
print("="*50)
print(f"Accuracy  : {accuracy*100:.2f}%")
print(f"Precision : {precision*100:.2f}%")
print(f"Recall    : {recall*100:.2f}%")
print(f"F1 Score  : {f1*100:.2f}%")
print("\n📋 Classification Report:")
print(classification_report(y_test, y_pred,
      target_names=['Legitimate', 'Fraud']))

# ── Plots Folder ──────────────────────────────────────────
plots_dir = os.path.join('..', 'dataset', 'plots')
os.makedirs(plots_dir, exist_ok=True)

# ── CHART 1: Confusion Matrix ─────────────────────────────
plt.figure(figsize=(7, 5))
cm = confusion_matrix(y_test, y_pred)
sns.heatmap(
    cm, annot=True, fmt='d',
    cmap='RdYlGn',
    xticklabels=['Legitimate', 'Fraud'],
    yticklabels=['Legitimate', 'Fraud']
)
plt.title('Confusion Matrix', fontsize=15, fontweight='bold')
plt.ylabel('Actual')
plt.xlabel('Predicted')
plt.tight_layout()
plt.savefig(os.path.join(plots_dir, 'chart6_confusion_matrix.png'), dpi=150)
plt.show()
print("✅ Chart 6 — Confusion Matrix saved!")

# ── CHART 2: Feature Importance ───────────────────────────
plt.figure(figsize=(9, 6))
importances = model.feature_importances_
feat_df = pd.DataFrame({
    'Feature': features,
    'Importance': importances
}).sort_values('Importance', ascending=True)

colors = ['#e74c3c' if i == len(feat_df)-1
          else '#3498db' for i in range(len(feat_df))]

plt.barh(feat_df['Feature'], feat_df['Importance'], color=colors)
plt.title('Feature Importance — What Detects Fraud?',
          fontsize=15, fontweight='bold')
plt.xlabel('Importance Score')
plt.tight_layout()
plt.savefig(os.path.join(plots_dir, 'chart7_feature_importance.png'), dpi=150)
plt.show()
print("✅ Chart 7 — Feature Importance saved!")

# ── Save Model ────────────────────────────────────────────
models_dir = os.path.join('..', 'models')
os.makedirs(models_dir, exist_ok=True)

# Save model
with open(os.path.join(models_dir, 'fraud_model.pkl'), 'wb') as f:
    pickle.dump(model, f)

# Save label encoder
with open(os.path.join(models_dir, 'label_encoder.pkl'), 'wb') as f:
    pickle.dump(le, f)

# Save feature names
with open(os.path.join(models_dir, 'features.pkl'), 'wb') as f:
    pickle.dump(features, f)

print("\n" + "="*50)
print("💾 MODEL SAVED SUCCESSFULLY!")
print("="*50)
print("📁 models/fraud_model.pkl")
print("📁 models/label_encoder.pkl")
print("📁 models/features.pkl")
