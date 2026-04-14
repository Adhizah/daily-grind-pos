import sqlite3

def update_images():
    image_mapping = {
        "Espresso": "/images/espresso.jpg",
        "Americano": "/images/americano.jpg",
        "Cappuccino": "/images/cappuccino.jpg",
        "Latte": "/images/coffee-latte.jpg",
        "Flat White": "/images/flat-white.jpg",
        "Macchiato": "/images/macchiato.jpg",
        "Mocha": "/images/mocha.jpg",
        "Iced Americano": "/images/iced-americano.jpg",
        "Iced Latte": "/images/iced-latte.jpg",
        "Iced Cappuccino": "/images/iced-cappuccino.jpg",
        "Iced Mocha": "/images/iced-mocha.jpg",
        "Cold Brew": "/images/cold-brew.jpg",
        "Vanilla Frappe": "/images/vanilla-frappe.jpg",
        "Caramel Frappe": "/images/caramel-frappe.jpg",
        "Mocha Frappe": "/images/mocha-frappe.jpg",
        "Coffee Frappe": "/images/coffee-frappe.jpg",
        "Chocolate Frappe": "/images/chocolate-frappe.jpg",
        "Croissant": "/images/croissant.jpg",
        "Muffin": "/images/muffins.jpg",
        "Cookie": "/images/cookies.jpg"
    }

    conn = sqlite3.connect('backend/pos.db')
    cursor = conn.cursor()

    for name, image_path in image_mapping.items():
        cursor.execute('''
            UPDATE products SET image = ? WHERE name = ?
        ''', (image_path, name))

    conn.commit()
    conn.close()
    print("Product images updated successfully!")

if __name__ == '__main__':
    update_images()
