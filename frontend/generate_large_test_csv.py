import csv
import random

def generate_mock_csv(file_path, num_rows=100):
    categories = ['Agriculture', 'Commercial', 'Domestic']
    districts = [
        'Visakhapatnam', 'Vijayawada', 'Guntur', 'Nellore', 
        'Kurnool', 'Tirupati', 'Rajahmundry', 'Kakinada', 
        'Kadapa', 'Anantapur'
    ]
    
    headers = [
        'consumer_id', 'tariff_category', 'district', 'monthly_units', 'connection_load_kw',
        'usage_morning', 'usage_afternoon', 'usage_evening', 'usage_night',
        'seasonal_variation', 'bill_amount'
    ]
    
    data = []
    for i in range(1, num_rows + 1):
        consumer_id = f"AP{1000 + i}"
        category = random.choice(categories)
        district = random.choice(districts)
        
        # Base realistic-ish numbers on category
        if category == 'Agriculture':
            units = random.randint(500, 3000)
            load = random.uniform(3.0, 15.0)
            morn, aft, eve, night = 40, 40, 10, 10
            seasonal = random.uniform(1.5, 4.0)
            bill = units * 0.5 
        elif category == 'Commercial':
            units = random.randint(2000, 15000)
            load = random.uniform(10.0, 50.0)
            morn, aft, eve, night = 20, 30, 30, 20
            seasonal = random.uniform(1.0, 2.0)
            bill = units * 8.5
        else: # Domestic
            units = random.randint(100, 800)
            load = random.uniform(1.0, 5.0)
            morn, aft, eve, night = 25, 15, 40, 20
            seasonal = random.uniform(1.0, 1.3)
            bill = units * 4.0
            
        noise = [random.randint(-5, 5) for _ in range(4)]
        morn = max(0, morn + noise[0])
        aft = max(0, aft + noise[1])
        eve = max(0, eve + noise[2])
        night = max(0, night + noise[3])
        
        total = morn + aft + eve + night
        morn = round((morn/total) * 100, 2)
        aft = round((aft/total) * 100, 2)
        eve = round((eve/total) * 100, 2)
        night = round(100.0 - (morn + aft + eve), 2)
        
        # Inject obvious "Frauds" into Agriculture (High night usage, high load)
        if category == 'Agriculture' and random.random() < 0.2:
            night = 60
            morn = 10
            aft = 10
            eve = 20
            load = 25.0
            units = 6000
            
        row = [
            consumer_id, category, district, units, round(load, 2), 
            morn, aft, eve, night, round(seasonal, 2), round(bill, 2)
        ]
        data.append(row)

    with open(file_path, 'w', newline='') as f:
        writer = csv.writer(f)
        writer.writerow(headers)
        writer.writerows(data)
        
    print(f"Successfully generated {num_rows} rows of test data with districts at {file_path}")

if __name__ == '__main__':
    target = r'p:\AI-Powered Tariff Misuse Detection System\AI_Tariff_Misuse_Detection_APTRANSCO\frontend\test_bulk_v2.csv'
    generate_mock_csv(target, 100)
