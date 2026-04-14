import sqlite3

def update_refunds_table():
    conn = sqlite3.connect('pos.db')
    cursor = conn.cursor()
    
    cursor.execute('PRAGMA table_info(refunds)')
    columns = [row[1] for row in cursor.fetchall()]
    
    if 'refund_method' not in columns:
        print("🔄 Adding refund_method column...")
        cursor.execute('ALTER TABLE refunds ADD COLUMN refund_method TEXT')
        
    if 'refunded_items' not in columns:
        print("🔄 Adding refunded_items column...")
        cursor.execute('ALTER TABLE refunds ADD COLUMN refunded_items TEXT')
        
    conn.commit()
    conn.close()
    print("✅ Refunds table updated.")

if __name__ == '__main__':
    update_refunds_table()
