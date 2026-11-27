import sqlite3
import os
import datetime

DB_PATH = 'voltguard.db'

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    c = conn.cursor()
    
    # ── Users Table ──
    c.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL,
            name TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # ── Audit Trails Table ──
    c.execute('''
        CREATE TABLE IF NOT EXISTS audit_trails (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            username TEXT NOT NULL,
            role TEXT NOT NULL,
            action TEXT NOT NULL,
            details TEXT
        )
    ''')

    # ── Predictions Table ──
    c.execute('''
        CREATE TABLE IF NOT EXISTS predictions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            consumer_id TEXT NOT NULL,
            tariff_category TEXT NOT NULL,
            monthly_units REAL,
            load_kw REAL,
            fraud_probability REAL,
            risk_level TEXT,
            status TEXT
        )
    ''')

    # ── Consumer Notes Table ──
    c.execute('''
        CREATE TABLE IF NOT EXISTS consumer_notes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            consumer_id TEXT NOT NULL,
            author TEXT NOT NULL,
            note TEXT NOT NULL
        )
    ''')
    
    # Check if admin exists; if not, seed default users
    c.execute('SELECT COUNT(*) FROM users')
    if c.fetchone()[0] == 0:
        c.execute('''
            INSERT INTO users (username, password, role, name) 
            VALUES ('admin', 'admin123', 'Admin', 'Admin Officer')
        ''')
        c.execute('''
            INSERT INTO users (username, password, role, name) 
            VALUES ('officer', 'officer123', 'Field Officer', 'Field Officer')
        ''')
        
    conn.commit()
    conn.close()

# ── User Functions ──
def authenticate_user(username, password):
    conn = get_db_connection()
    user = conn.execute('SELECT * FROM users WHERE username = ? AND password = ?', (username, password)).fetchone()
    conn.close()
    if user:
        return dict(user)
    return None

def get_all_users():
    conn = get_db_connection()
    users = conn.execute('SELECT id, username, role, name, created_at FROM users').fetchall()
    conn.close()
    return [dict(u) for u in users]

def get_user_by_id(user_id):
    conn = get_db_connection()
    user = conn.execute('SELECT id, username, role, name, created_at FROM users WHERE id = ?', (user_id,)).fetchone()
    conn.close()
    if user:
        return dict(user)
    return None

def add_user(username, password, role, name):
    conn = get_db_connection()
    try:
        conn.execute('INSERT INTO users (username, password, role, name) VALUES (?, ?, ?, ?)', 
                     (username, password, role, name))
        conn.commit()
        return True, "User added successfully"
    except sqlite3.IntegrityError:
        return False, "Username already exists"
    finally:
        conn.close()

def delete_user(user_id):
    conn = get_db_connection()
    conn.execute('DELETE FROM users WHERE id = ?', (user_id,))
    conn.commit()
    conn.close()
    return True

def change_user_password(user_id, new_password):
    conn = get_db_connection()
    conn.execute('UPDATE users SET password = ? WHERE id = ?', (new_password, user_id))
    conn.commit()
    conn.close()
    return True

# ── Audit Functions ──
def log_action(username, role, action, details=""):
    conn = get_db_connection()
    timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    conn.execute('INSERT INTO audit_trails (timestamp, username, role, action, details) VALUES (?, ?, ?, ?, ?)', 
                 (timestamp, username, role, action, details))
    conn.commit()
    conn.close()

def get_audit_trail(limit=100):
    conn = get_db_connection()
    logs = conn.execute('SELECT * FROM audit_trails ORDER BY id DESC LIMIT ?', (limit,)).fetchall()
    conn.close()
    return [dict(l) for l in logs]

def get_login_history(limit=50):
    conn = get_db_connection()
    logs = conn.execute("SELECT * FROM audit_trails WHERE action = 'Login' ORDER BY id DESC LIMIT ?", (limit,)).fetchall()
    conn.close()
    return [dict(l) for l in logs]

# Init DB on load
init_db()

# ── Predictions and Notes Functions ──
def log_prediction(consumer_id, tariff_category, monthly_units, load_kw, fraud_probability, risk_level, status):
    conn = get_db_connection()
    conn.execute('''
        INSERT INTO predictions 
        (consumer_id, tariff_category, monthly_units, load_kw, fraud_probability, risk_level, status) 
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ''', (consumer_id, tariff_category, monthly_units, load_kw, fraud_probability, risk_level, status))
    conn.commit()
    conn.close()

def get_consumer_history(consumer_id, limit=50):
    conn = get_db_connection()
    history = conn.execute('SELECT * FROM predictions WHERE consumer_id = ? ORDER BY timestamp DESC LIMIT ?', (consumer_id, limit)).fetchall()
    conn.close()
    return [dict(h) for h in history]

def get_recent_high_risk(hours=24, limit=20):
    conn = get_db_connection()
    time_threshold = (datetime.datetime.utcnow() - datetime.timedelta(hours=hours)).strftime("%Y-%m-%d %H:%M:%S")
    records = conn.execute('''
        SELECT * FROM predictions 
        WHERE risk_level = 'HIGH' AND timestamp >= ? 
        ORDER BY timestamp DESC LIMIT ?
    ''', (time_threshold, limit)).fetchall()
    conn.close()
    return [dict(r) for r in records]

def get_daily_summary():
    conn = get_db_connection()
    today = datetime.datetime.utcnow().strftime("%Y-%m-%d")
    total = conn.execute('SELECT COUNT(*) FROM predictions WHERE date(timestamp) = ?', (today,)).fetchone()[0]
    high_risk = conn.execute("SELECT COUNT(*) FROM predictions WHERE date(timestamp) = ? AND risk_level = 'HIGH'", (today,)).fetchone()[0]
    frauds = conn.execute("SELECT COUNT(*) FROM predictions WHERE date(timestamp) = ? AND status = 'FRAUD'", (today,)).fetchone()[0]
    conn.close()
    return {'total': total, 'high_risk': high_risk, 'frauds': frauds}

def add_consumer_note(consumer_id, author, note):
    conn = get_db_connection()
    conn.execute('INSERT INTO consumer_notes (consumer_id, author, note) VALUES (?, ?, ?)', (consumer_id, author, note))
    conn.commit()
    conn.close()

def get_consumer_notes(consumer_id):
    conn = get_db_connection()
    notes = conn.execute('SELECT * FROM consumer_notes WHERE consumer_id = ? ORDER BY timestamp DESC', (consumer_id,)).fetchall()
    conn.close()
    return [dict(n) for n in notes]
