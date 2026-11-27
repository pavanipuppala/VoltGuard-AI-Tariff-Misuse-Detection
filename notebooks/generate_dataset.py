import pandas as pd
import numpy as np
import os

np.random.seed(42)
n_samples = 5000

data = []

for i in range(n_samples):
    consumer_id = f"AP{1000 + i}"
    
    # Randomly assign tariff category
    tariff_category = np.random.choice(
        ['Agriculture', 'Domestic', 'Commercial'],
        p=[0.4, 0.4, 0.2]
    )
    
    # ---------- LEGITIMATE consumers ----------
    if tariff_category == 'Agriculture':
        is_fraud = 0
        monthly_units = np.random.randint(100, 400)
        connection_load_kw = np.random.choice([3, 5, 7.5])
        # Agriculture = mostly morning + night (irrigation)
        usage_morning   = round(np.random.uniform(0.35, 0.50), 2)
        usage_afternoon = round(np.random.uniform(0.10, 0.20), 2)
        usage_evening   = round(np.random.uniform(0.05, 0.15), 2)
        usage_night     = round(1 - usage_morning - usage_afternoon - usage_evening, 2)
        # Less usage in monsoon (rain = no irrigation needed)
        seasonal_variation = round(np.random.uniform(-0.3, -0.1), 2)

    elif tariff_category == 'Domestic':
        is_fraud = 0
        monthly_units = np.random.randint(50, 300)
        connection_load_kw = np.random.choice([1, 2, 3])
        # Domestic = mostly evening usage (people at home)
        usage_evening   = round(np.random.uniform(0.35, 0.50), 2)
        usage_morning   = round(np.random.uniform(0.15, 0.25), 2)
        usage_afternoon = round(np.random.uniform(0.10, 0.20), 2)
        usage_night     = round(1 - usage_morning - usage_afternoon - usage_evening, 2)
        seasonal_variation = round(np.random.uniform(0.05, 0.20), 2)

    else:  # Commercial
        is_fraud = 0
        monthly_units = np.random.randint(200, 800)
        connection_load_kw = np.random.choice([5, 10, 15])
        # Commercial = daytime usage (shops open)
        usage_afternoon = round(np.random.uniform(0.35, 0.50), 2)
        usage_morning   = round(np.random.uniform(0.20, 0.30), 2)
        usage_evening   = round(np.random.uniform(0.15, 0.25), 2)
        usage_night     = round(1 - usage_morning - usage_afternoon - usage_evening, 2)
        seasonal_variation = round(np.random.uniform(0.0, 0.10), 2)

    # ---------- FRAUD consumers ----------
    # 20% of Agriculture connections are actually domestic misuse
    if tariff_category == 'Agriculture' and np.random.random() < 0.20:
        is_fraud = 1
        monthly_units = np.random.randint(250, 700)  # High usage
        connection_load_kw = np.random.choice([3, 5, 7.5])
        # Fraud = domestic pattern on agriculture connection
        usage_evening   = round(np.random.uniform(0.35, 0.50), 2)
        usage_morning   = round(np.random.uniform(0.15, 0.25), 2)
        usage_afternoon = round(np.random.uniform(0.10, 0.20), 2)
        usage_night     = round(1 - usage_morning - usage_afternoon - usage_evening, 2)
        # No seasonal drop (domestic usage continues in monsoon)
        seasonal_variation = round(np.random.uniform(0.05, 0.20), 2)

    # Calculate bill
    if tariff_category == 'Agriculture':
        rate = 0.0  # Free / subsidized in AP
    elif tariff_category == 'Domestic':
        rate = 4.5
    else:
        rate = 7.0

    bill_amount = round(monthly_units * rate, 2)

    data.append([
        consumer_id,
        tariff_category,
        monthly_units,
        connection_load_kw,
        usage_morning,
        usage_afternoon,
        usage_evening,
        usage_night,
        seasonal_variation,
        bill_amount,
        is_fraud
    ])

# Create DataFrame
columns = [
    'consumer_id', 'tariff_category', 'monthly_units',
    'connection_load_kw', 'usage_morning', 'usage_afternoon',
    'usage_evening', 'usage_night', 'seasonal_variation',
    'bill_amount', 'is_fraud'
]

df = pd.DataFrame(data, columns=columns)

# Save to dataset folder
output_path = os.path.join('..', 'dataset', 'consumer_data.csv')
df.to_csv(output_path, index=False)

print(f"✅ Dataset created successfully!")
print(f"📊 Total records: {len(df)}")
print(f"🚨 Fraud cases: {df['is_fraud'].sum()}")
print(f"✅ Legitimate cases: {len(df) - df['is_fraud'].sum()}")
print(f"\n📁 Saved to: dataset/consumer_data.csv")
print(f"\n🔍 Sample Data:")
print(df.head())
