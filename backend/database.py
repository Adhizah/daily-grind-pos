import sqlite3
import hashlib

def init_db():
    try:
        print("🔄 Creating database connection...")
        conn = sqlite3.connect('pos.db')
        cursor = conn.cursor()
        
        print("🔄 Creating users table...")
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS users (
                user_id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                role TEXT CHECK(role IN ('Admin', 'Manager', 'Cashier')) NOT NULL,
                full_name TEXT,
                email TEXT,
                phone TEXT,
                is_active INTEGER DEFAULT 1
            )
        ''')
        
        print("🔄 Creating products table...")
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS products (
                product_id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                barcode TEXT UNIQUE,
                price REAL NOT NULL,
                stock INTEGER DEFAULT 0,
                category TEXT,
                description TEXT,
                image TEXT,
                sizes TEXT,
                default_sugar TEXT,
                default_ice TEXT,
                mood TEXT,
                is_active INTEGER DEFAULT 1
            )
        ''')

        print("🔄 Creating customers table...")
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS customers (
                customer_id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                phone TEXT,
                email TEXT,
                loyalty_points INTEGER DEFAULT 0,
                address TEXT,
                birthday DATE,
                notes TEXT
            )
        ''')
        
        print("🔄 Creating sales table...")
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS sales (
                sale_id INTEGER PRIMARY KEY AUTOINCREMENT,
                date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                user_id INTEGER,
                customer_id INTEGER,
                customer_name TEXT,
                subtotal REAL DEFAULT 0,
                tax REAL DEFAULT 0,
                discount REAL DEFAULT 0,
                total_amount REAL NOT NULL,
                payment_method TEXT,
                payment_details TEXT,
                status TEXT DEFAULT 'Completed',
                FOREIGN KEY(user_id) REFERENCES users(user_id),
                FOREIGN KEY(customer_id) REFERENCES customers(customer_id)
            )
        ''')
        
        print("🔄 Creating sales_items table...")
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS sales_items (
                sale_item_id INTEGER PRIMARY KEY AUTOINCREMENT,
                sale_id INTEGER,
                product_id INTEGER,
                quantity INTEGER NOT NULL,
                price_at_sale REAL NOT NULL,
                FOREIGN KEY(sale_id) REFERENCES sales(sale_id),
                FOREIGN KEY(product_id) REFERENCES products(product_id)
            )
        ''')

        print("🔄 Creating settings table...")
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS settings (
                setting_key TEXT PRIMARY KEY,
                setting_value TEXT
            )
        ''')

        print("🔄 Creating promotions table...")
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS promotions (
                promo_id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                description TEXT,
                code TEXT UNIQUE NOT NULL,
                discount_type TEXT NOT NULL,
                discount_value REAL NOT NULL,
                min_purchase REAL DEFAULT 0,
                eligibility TEXT DEFAULT 'All',
                applicable_items TEXT, -- JSON array of product IDs or categories
                start_date DATETIME,
                end_date DATETIME,
                usage_limit INTEGER DEFAULT 0,
                current_usage INTEGER DEFAULT 0,
                is_active INTEGER DEFAULT 1
            )
        ''')

        print("🔄 Creating refunds table...")
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS refunds (
                refund_id INTEGER PRIMARY KEY AUTOINCREMENT,
                sale_id INTEGER,
                user_id INTEGER,
                refund_type TEXT CHECK(refund_type IN ('Full', 'Partial')),
                refund_amount REAL,
                refund_method TEXT,
                refunded_items TEXT, -- JSON array of {product_id, quantity}
                reason TEXT,
                notes TEXT,
                date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(sale_id) REFERENCES sales(sale_id),
                FOREIGN KEY(user_id) REFERENCES users(user_id)
            )
        ''')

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
        
        # Insert default users
        print("🔄 Creating default users...")
        default_users = [
            ('admin', 'admin123', 'Admin', 'System Admin', 'admin@dailygrind.com'),
            ('manager', 'manager123', 'Manager', 'Store Manager', 'manager@dailygrind.com'),
            ('cashier', 'cashier123', 'Cashier', 'Lead Cashier', 'cashier@dailygrind.com')
        ]
        
        for username, password, role, full_name, email in default_users:
            pass_hash = hashlib.sha256(password.encode()).hexdigest()
            try:
                cursor.execute(
                    'INSERT INTO users (username, password_hash, role, full_name, email, is_active) VALUES (?, ?, ?, ?, ?, 1)',
                    (username, pass_hash, role, full_name, email)
                )
            except sqlite3.IntegrityError:
                pass # User already exists
        
        conn.commit()
        conn.close()
        
        print("✅ Database created successfully! File: pos.db")
        print("📌 Default logins: admin/admin123, manager/manager123, cashier/cashier123")
        
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == '__main__':
    init_db()
