import sqlite3

def update_promotions_v2():
    conn = sqlite3.connect('pos.db')
    cursor = conn.cursor()
    
    cursor.execute('PRAGMA table_info(promotions)')
    columns = [row[1] for row in cursor.fetchall()]
    
    if 'auto_apply' not in columns:
        print("🔄 Adding auto_apply column...")
        cursor.execute('ALTER TABLE promotions ADD COLUMN auto_apply INTEGER DEFAULT 0')
        
    if 'applicable_type' not in columns:
        print("🔄 Adding applicable_type column...")
        cursor.execute("ALTER TABLE promotions ADD COLUMN applicable_type TEXT DEFAULT 'All'")
        
    conn.commit()
    conn.close()
    print("✅ Promotions table updated (V2).")

if __name__ == '__main__':
    update_promotions_v2()
