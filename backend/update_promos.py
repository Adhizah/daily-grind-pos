import sqlite3

def update_promotions_table():
    conn = sqlite3.connect('pos.db')
    cursor = conn.cursor()
    
    cursor.execute('PRAGMA table_info(promotions)')
    columns = [row[1] for row in cursor.fetchall()]
    
    new_cols = [
        ('min_purchase', 'REAL DEFAULT 0'),
        ('eligibility', "TEXT DEFAULT 'All'"),
        ('applicable_items', 'TEXT'),
        ('current_usage', 'INTEGER DEFAULT 0')
    ]
    
    for col_name, col_def in new_cols:
        if col_name not in columns:
            print(f"🔄 Adding {col_name} column to promotions table...")
            cursor.execute(f'ALTER TABLE promotions ADD COLUMN {col_name} {col_def}')
            conn.commit()
            
    conn.close()
    print("✅ Promotions table updated.")

if __name__ == '__main__':
    update_promotions_table()
