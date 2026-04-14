import sqlite3

def add_paystack_table():
    conn = sqlite3.connect('pos.db')
    cursor = conn.cursor()
    print("🔄 Creating paystack_transactions table...")
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS paystack_transactions (
          transaction_id INTEGER PRIMARY KEY AUTOINCREMENT,
          sale_id INTEGER,
          reference TEXT UNIQUE NOT NULL,
          authorization_code TEXT,
          email TEXT,
          amount REAL NOT NULL,
          currency TEXT DEFAULT 'GHS',
          channel TEXT CHECK(channel IN ('card', 'mobile_money', 'bank', 'qr')),
          provider TEXT,
          status TEXT CHECK(status IN ('pending', 'success', 'failed', 'abandoned')),
          paid_at TIMESTAMP,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          metadata TEXT,
          gateway_response TEXT,
          FOREIGN KEY(sale_id) REFERENCES sales(sale_id)
        )
    ''')
    conn.commit()
    conn.close()
    print("✅ paystack_transactions table created successfully!")

if __name__ == '__main__':
    add_paystack_table()
