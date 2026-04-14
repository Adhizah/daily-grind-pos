import sqlite3, hashlib
conn = sqlite3.connect('pos.db')
cursor = conn.cursor()
c_pass = hashlib.sha256('cashier123'.encode()).hexdigest()
m_pass = hashlib.sha256('manager123'.encode()).hexdigest()
cursor.execute("INSERT INTO users (username, password_hash, role) VALUES ('cashier', ?, 'Cashier')", (c_pass,))
cursor.execute("INSERT INTO users (username, password_hash, role) VALUES ('manager', ?, 'Manager')", (m_pass,))
conn.commit()
