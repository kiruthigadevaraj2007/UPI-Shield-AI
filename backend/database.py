import sqlite3
import os

BASE_DIR = os.path.dirname(
    os.path.dirname(os.path.abspath(__file__))
)

DB_FOLDER = os.path.join(BASE_DIR, "database")
DB_PATH = os.path.join(DB_FOLDER, "fraud_history.db")

os.makedirs(DB_FOLDER, exist_ok=True)


def connect_db():
    return sqlite3.connect(DB_PATH)


def create_table():

    conn = connect_db()

    try:
        cursor = conn.cursor()

        # QR suspicious history
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS suspicious_qr (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                upi_id TEXT,
                amount REAL,
                qr_data TEXT,
                risk_score INTEGER,
                reason TEXT,
                status TEXT
            )
        """)

        # QR scan history
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS scan_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                upi_id TEXT,
                amount REAL,
                risk_score INTEGER,
                status TEXT,
                scanned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # Message scan history
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS message_scan_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                message TEXT,
                risk_score INTEGER,
                status TEXT,
                reasons TEXT,
                scanned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        conn.commit()

    finally:
        conn.close()


if __name__ == "__main__":
    create_table()
    print("Database tables created successfully!")