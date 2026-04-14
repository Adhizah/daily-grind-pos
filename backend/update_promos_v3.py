import sqlite3

def update_promotions_v3():
    conn = sqlite3.connect('pos.db')
    cursor = conn.cursor()
    
    cursor.execute('PRAGMA table_info(promotions)')
    columns = [row[1] for row in cursor.fetchall()]
    
    if 'buy_qty' not in columns:
        print("🔄 Adding buy_qty column...")
        cursor.execute('ALTER TABLE promotions ADD COLUMN buy_qty INTEGER DEFAULT 1')
        
    if 'get_qty' not in columns:
        print("🔄 Adding get_qty column...")
        cursor.execute('ALTER TABLE promotions ADD COLUMN get_qty INTEGER DEFAULT 1')
        
    conn.commit()
    conn.close()
    print("✅ Promotions table updated (V3).")

if __name__ == '__main__':
    update_promotions_v3()
