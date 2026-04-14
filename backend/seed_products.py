import sqlite3

products = [
    ("Espresso", "1001", 3.00, 100, "Hot Coffee", "/images/espresso.jpg"),
    ("Americano", "1002", 3.50, 100, "Hot Coffee", "/images/americano.jpg"),
    ("Cappuccino", "1003", 4.50, 100, "Hot Coffee", "/images/cappuccino.jpg"),
    ("Latte", "1004", 4.50, 100, "Hot Coffee", "/images/coffee-latte.jpg"),
    ("Flat White", "1005", 4.50, 100, "Hot Coffee", "/images/flat-white.jpg"),
    ("Macchiato", "1006", 4.00, 100, "Hot Coffee", "/images/macchiato.jpg"),
    ("Mocha", "1007", 5.00, 100, "Hot Coffee", "/images/mocha.jpg"),
    
    ("Iced Americano", "2001", 4.00, 100, "Iced Coffee", "/images/iced-americano.jpg"),
    ("Iced Latte", "2002", 5.00, 100, "Iced Coffee", "/images/iced-latte.jpg"),
    ("Iced Cappuccino", "2003", 5.00, 100, "Iced Coffee", "/images/iced-cappuccino.jpg"),
    ("Iced Mocha", "2004", 5.50, 100, "Iced Coffee", "/images/iced-mocha.jpg"),
    ("Cold Brew", "2005", 4.50, 100, "Iced Coffee", "/images/cold-brew.jpg"),
    
    ("Vanilla Frappe", "3001", 6.00, 100, "Frappes", "/images/vanilla-frappe.jpg"),
    ("Caramel Frappe", "3002", 6.00, 100, "Frappes", "/images/caramel-frappe.jpg"),
    ("Mocha Frappe", "3003", 6.00, 100, "Frappes", "/images/mocha-frappe.jpg"),
    ("Coffee Frappe", "3004", 5.50, 100, "Frappes", "/images/coffee-frappe.jpg"),
    ("Chocolate Frappe", "3005", 6.00, 100, "Frappes", "/images/chocolate-frappe.jpg"),
    
    ("Croissant", "4001", 3.50, 50, "Pastries", "/images/croissant.jpg"),
    ("Muffin", "4002", 3.00, 50, "Pastries", "/images/muffins.jpg"),
    ("Cookie", "4003", 2.50, 50, "Pastries", "/images/cookies.jpg")
]

conn = sqlite3.connect('backend/pos.db')
cursor = conn.cursor()

for p in products:
    try:
        cursor.execute('''
            INSERT INTO products (name, barcode, price, stock, category, image) 
            VALUES (?, ?, ?, ?, ?, ?)
        ''', p)
    except sqlite3.IntegrityError:
        # If it exists, let's also update the image to be safe
        cursor.execute('''
            UPDATE products SET image = ? WHERE barcode = ?
        ''', (p[5], p[1]))

conn.commit()
conn.close()
print("Products seeded successfully!")
