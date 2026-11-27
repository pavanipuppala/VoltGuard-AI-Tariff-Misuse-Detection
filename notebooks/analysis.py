import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import os

# ── Load Dataset ──────────────────────────────────────────
df = pd.read_csv(os.path.join('..', 'dataset', 'consumer_data.csv'))

print("✅ Dataset Loaded!")
print(f"Shape: {df.shape}")
print(f"\nColumn Info:")
print(df.dtypes)
print(f"\nFraud Distribution:")
print(df['is_fraud'].value_counts())

# ── Plot Folder ───────────────────────────────────────────
plots_dir = os.path.join('..', 'dataset', 'plots')
os.makedirs(plots_dir, exist_ok=True)

sns.set_theme(style="darkgrid")
colors = {"Legitimate": "#2ecc71", "Fraud": "#e74c3c"}

# ══════════════════════════════════════════════════════════
# CHART 1: Fraud vs Legitimate Count
# ══════════════════════════════════════════════════════════
plt.figure(figsize=(7, 5))
ax = sns.countplot(
    x='is_fraud', data=df,
    palette=['#2ecc71', '#e74c3c']
)
ax.set_xticklabels(['Legitimate', 'Fraud'])
ax.set_title('Fraud vs Legitimate Consumers', fontsize=15, fontweight='bold')
ax.set_xlabel('Consumer Type')
ax.set_ylabel('Count')
for p in ax.patches:
    ax.annotate(f'{int(p.get_height())}',
                (p.get_x() + p.get_width() / 2., p.get_height()),
                ha='center', va='bottom', fontsize=12, fontweight='bold')
plt.tight_layout()
plt.savefig(os.path.join(plots_dir, 'chart1_fraud_count.png'), dpi=150)
plt.show()
print("✅ Chart 1 saved!")

# ══════════════════════════════════════════════════════════
# CHART 2: Monthly Units — Fraud vs Legitimate
# ══════════════════════════════════════════════════════════
plt.figure(figsize=(8, 5))
df['fraud_label'] = df['is_fraud'].map({0: 'Legitimate', 1: 'Fraud'})
sns.boxplot(
    x='fraud_label', y='monthly_units', data=df,
    palette=['#2ecc71', '#e74c3c']
)
plt.title('Monthly Units: Fraud vs Legitimate', fontsize=15, fontweight='bold')
plt.xlabel('Consumer Type')
plt.ylabel('Monthly Units Consumed')
plt.tight_layout()
plt.savefig(os.path.join(plots_dir, 'chart2_monthly_units.png'), dpi=150)
plt.show()
print("✅ Chart 2 saved!")

# ══════════════════════════════════════════════════════════
# CHART 3: Time of Use Pattern — Fraud vs Legitimate
# ══════════════════════════════════════════════════════════
fraud_df = df[df['is_fraud'] == 1]
legit_df = df[df['is_fraud'] == 0]

time_slots = ['usage_morning', 'usage_afternoon', 'usage_evening', 'usage_night']
labels     = ['Morning\n6AM-12PM', 'Afternoon\n12PM-6PM',
              'Evening\n6PM-11PM', 'Night\n11PM-6AM']

fraud_means = fraud_df[time_slots].mean().values
legit_means = legit_df[time_slots].mean().values

x = np.arange(len(labels))
width = 0.35

fig, ax = plt.subplots(figsize=(9, 5))
bars1 = ax.bar(x - width/2, legit_means, width, label='Legitimate', color='#2ecc71')
bars2 = ax.bar(x + width/2, fraud_means, width, label='Fraud',      color='#e74c3c')

ax.set_title('Time-of-Use Pattern: Fraud vs Legitimate', fontsize=15, fontweight='bold')
ax.set_xticks(x)
ax.set_xticklabels(labels)
ax.set_ylabel('Average Usage %')
ax.legend()
ax.set_ylim(0, 0.6)
for bar in bars1:
    ax.text(bar.get_x() + bar.get_width()/2,
            bar.get_height() + 0.01,
            f'{bar.get_height():.2f}', ha='center', fontsize=9)
for bar in bars2:
    ax.text(bar.get_x() + bar.get_width()/2,
            bar.get_height() + 0.01,
            f'{bar.get_height():.2f}', ha='center', fontsize=9)
plt.tight_layout()
plt.savefig(os.path.join(plots_dir, 'chart3_time_pattern.png'), dpi=150)
plt.show()
print("✅ Chart 3 saved!")

# ══════════════════════════════════════════════════════════
# CHART 4: Seasonal Variation — Fraud vs Legitimate
# ══════════════════════════════════════════════════════════
plt.figure(figsize=(8, 5))

fraud_seasonal = df[df['is_fraud'] == 1]['seasonal_variation']
legit_seasonal = df[df['is_fraud'] == 0]['seasonal_variation']

plt.hist(legit_seasonal, bins=30, alpha=0.7, color='#2ecc71', label='Legitimate')
plt.hist(fraud_seasonal, bins=30, alpha=0.7, color='#e74c3c', label='Fraud')

plt.title('Seasonal Variation Distribution', fontsize=15, fontweight='bold')
plt.xlabel('Seasonal Variation (negative = less in monsoon)')
plt.ylabel('Count')
plt.legend()
plt.tight_layout()
plt.savefig(os.path.join(plots_dir, 'chart4_seasonal.png'), dpi=150)
plt.show()
print("✅ Chart 4 saved!")

# ══════════════════════════════════════════════════════════
# CHART 5: Correlation Heatmap
# ══════════════════════════════════════════════════════════
plt.figure(figsize=(10, 7))
numeric_cols = ['monthly_units', 'connection_load_kw',
                'usage_morning', 'usage_afternoon',
                'usage_evening', 'usage_night',
                'seasonal_variation', 'bill_amount', 'is_fraud']
corr = df[numeric_cols].corr()
sns.heatmap(
    corr, annot=True, fmt='.2f',
    cmap='RdYlGn', linewidths=0.5,
    annot_kws={"size": 9}
)
plt.title('Feature Correlation Heatmap', fontsize=15, fontweight='bold')
plt.tight_layout()
plt.savefig(os.path.join(plots_dir, 'chart5_heatmap.png'), dpi=150)
plt.show()
print("✅ Chart 5 saved!")

# ══════════════════════════════════════════════════════════
# SUMMARY
# ══════════════════════════════════════════════════════════
print("\n" + "="*50)
print("📊 ANALYSIS SUMMARY")
print("="*50)
print(f"Total Consumers    : {len(df)}")
print(f"Fraud Cases        : {df['is_fraud'].sum()} ({df['is_fraud'].mean()*100:.1f}%)")
print(f"Avg Units (Fraud)  : {fraud_df['monthly_units'].mean():.1f}")
print(f"Avg Units (Legit)  : {legit_df['monthly_units'].mean():.1f}")
print(f"Avg Evening (Fraud): {fraud_df['usage_evening'].mean():.2f}")
print(f"Avg Evening (Legit): {legit_df['usage_evening'].mean():.2f}")
print(f"\n✅ All 5 charts saved to: dataset/plots/")
