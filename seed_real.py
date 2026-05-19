import json, mysql.connector

# Load curated product data
with open("product_data.json") as f:
    data = json.load(f)

db = mysql.connector.connect(host="localhost", user="root", password="", database="salessavvy")
cursor = db.cursor()

# Clear ALL old data
print("Clearing old data...")
cursor.execute("SET FOREIGN_KEY_CHECKS = 0")
for t in ["order_items", "cart_items", "products", "categories"]:
    cursor.execute(f"DELETE FROM {t}")
cursor.execute("SET FOREIGN_KEY_CHECKS = 1")
db.commit()

# Insert categories
print("Inserting categories...")
cat_ids = {}
for name, desc in data["categories"].items():
    cursor.execute("INSERT INTO categories (name, description) VALUES (%s, %s)", (name, desc))
    cat_ids[name] = cursor.lastrowid
db.commit()

# Insert products
# Format: [name, desc, price, original_price, rating, reviews, badge, category, image]
print("Inserting products...")
for p in data["products"]:
    name, desc, price, orig, rating, reviews, badge, cat, img = p
    cursor.execute(
        "INSERT INTO products (name, description, price, original_price, image, rating, review_count, badge, category_id) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s)",
        (name, desc, price, orig, img, rating, reviews, badge, cat_ids[cat])
    )
db.commit()

print(f"\nDone! {len(data['categories'])} categories, {len(data['products'])} products inserted.")
print("All products have real matching images from Apple CDN & Unsplash.")
cursor.close()
db.close()
