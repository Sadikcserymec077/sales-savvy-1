import requests
import mysql.connector

print("Fetching high-quality e-commerce dataset...")
res = requests.get("https://api.escuelajs.co/api/v1/products")
data = res.json()

if not data or isinstance(data, dict):
    print("Failed to fetch products")
    exit(1)

products = []
categories = {}
USD_TO_INR = 83

for item in data:
    title = item.get("title")
    if not title: continue
    
    desc = item.get("description", title)
    price_val = item.get("price", 19)
    price_inr = round(price_val * USD_TO_INR)
    
    cat_obj = item.get("category", {})
    cat_name = cat_obj.get("name", "General")
    
    images = item.get("images", [])
    if not images: continue
    image_url = images[0]
    if image_url.startswith("["):
        image_url = image_url.strip("[]\"'")
        
    # Clean image url
    import re
    image_url = re.sub(r'\["?', '', image_url)
    image_url = re.sub(r'"?\]', '', image_url)
    if not image_url.startswith("http"): continue
        
    categories[cat_name] = f"{cat_name} products"
    
    products.append({
        "name": title[:255],
        "desc": desc[:1000],
        "price": price_inr,
        "original_price": price_inr + round(price_inr * 0.15),
        "image": image_url[:500],
        "rating": 4.5,
        "category": cat_name
    })

print(f"Parsed {len(products)} products with valid images! Seeding database...")

db = mysql.connector.connect(host="localhost", user="root", password="", database="salessavvy")
cursor = db.cursor()

cursor.execute("SET FOREIGN_KEY_CHECKS = 0")
for t in ["order_items", "cart_items", "products", "categories"]:
    cursor.execute(f"DELETE FROM {t}")
cursor.execute("SET FOREIGN_KEY_CHECKS = 1")
db.commit()

cat_id_map = {}
for c_name, c_desc in categories.items():
    cursor.execute("INSERT INTO categories (name, description) VALUES (%s, %s)", (c_name, c_desc))
    cat_id_map[c_name] = cursor.lastrowid
db.commit()

for p in products:
    cursor.execute(
        "INSERT INTO products (name, description, price, original_price, image, rating, review_count, badge, category_id) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)",
        (p["name"], p["desc"], p["price"], p["original_price"], p["image"], p["rating"], 120, None, cat_id_map[p["category"]])
    )
db.commit()

print("Successfully seeded the database!")
cursor.close()
db.close()
