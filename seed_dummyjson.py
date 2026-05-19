import requests
import mysql.connector

# USD to INR conversion rate
USD_TO_INR = 83

# Fetch ALL products from DummyJSON
print("Fetching all products from DummyJSON...")
all_products = []
skip = 0
while True:
    res = requests.get(f"https://dummyjson.com/products?limit=30&skip={skip}")
    data = res.json()
    all_products.extend(data["products"])
    skip += 30
    if skip >= data["total"]:
        break
print(f"Fetched {len(all_products)} products total")

# Get unique categories
categories = {}
for p in all_products:
    cat = p["category"]
    if cat not in categories:
        categories[cat] = cat.replace("-", " ").title()

print(f"Found {len(categories)} categories: {list(categories.values())}")

# Connect to MySQL
db = mysql.connector.connect(host="localhost", user="root", password="", database="salessavvy")
cursor = db.cursor()

# Clear old data
print("Clearing old data...")
cursor.execute("SET FOREIGN_KEY_CHECKS = 0")
cursor.execute("DELETE FROM order_items")
cursor.execute("DELETE FROM cart_items")
cursor.execute("DELETE FROM products")
cursor.execute("DELETE FROM categories")
cursor.execute("SET FOREIGN_KEY_CHECKS = 1")
db.commit()

# Insert categories with better descriptions
print("Inserting categories...")
cat_descriptions = {
    "Beauty": "Cosmetics, skincare and beauty essentials",
    "Fragrances": "Perfumes and colognes from top brands",
    "Furniture": "Premium furniture for home and office",
    "Groceries": "Fresh food, beverages and daily essentials",
    "Home Decoration": "Stylish decor for every room",
    "Kitchen Accessories": "Essential tools for your kitchen",
    "Laptops": "High-performance laptops for work and play",
    "Mens Shirts": "Stylish shirts for every occasion",
    "Mens Shoes": "Comfortable and trendy footwear",
    "Mens Watches": "Premium timepieces for men",
    "Mobile Accessories": "Cases, chargers and more",
    "Motorcycle": "Motorcycles and riding gear",
    "Skin Care": "Nourishing skincare products",
    "Smartphones": "Latest smartphones from top brands",
    "Sports Accessories": "Gear up for your favourite sport",
    "Sunglasses": "UV protection with style",
    "Tablets": "Tablets for productivity and entertainment",
    "Tops": "Trendy tops and casual wear",
    "Vehicle": "Cars and automotive accessories",
    "Womens Bags": "Designer bags and handbags",
    "Womens Dresses": "Elegant dresses for every occasion",
    "Womens Jewellery": "Beautiful jewellery and accessories",
    "Womens Shoes": "Stylish footwear for women",
    "Womens Watches": "Elegant timepieces for women",
}

cat_id_map = {}
for slug, name in categories.items():
    desc = cat_descriptions.get(name, f"{name} products")
    cursor.execute("INSERT INTO categories (name, description) VALUES (%s, %s)", (name, desc))
    cat_id_map[slug] = cursor.lastrowid
db.commit()

# Insert products with INR prices
print("Inserting products with INR prices...")
for p in all_products:
    name = p["title"]
    desc = p["description"]
    price_usd = p["price"]
    discount = p.get("discountPercentage", 0)

    # Convert to INR and round nicely
    price_inr = round(price_usd * USD_TO_INR)
    # Round to nearest 9 for realistic pricing (e.g., 4999, 1299)
    if price_inr > 100:
        price_inr = (price_inr // 100) * 100 + 99
    elif price_inr > 10:
        price_inr = (price_inr // 10) * 10 + 9

    original_price_inr = round(price_inr / (1 - discount / 100)) if discount > 0 else 0
    if original_price_inr > 100:
        original_price_inr = (original_price_inr // 100) * 100 + 99

    image = p.get("thumbnail", p["images"][0] if p["images"] else "")
    rating = p.get("rating", 0)
    # Use reviews array length if available, otherwise use stock as proxy
    review_count = len(p.get("reviews", [])) if p.get("reviews") else p.get("stock", 0)
    badge_val = None
    if rating >= 4.7:
        badge_val = "Top Rated"
    elif discount >= 15:
        badge_val = "Hot Deal"
    cat_id = cat_id_map.get(p["category"])

    cursor.execute(
        "INSERT INTO products (name, description, price, original_price, image, rating, review_count, badge, category_id) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)",
        (name, desc, price_inr, original_price_inr, image, rating, review_count, badge_val, cat_id)
    )
db.commit()

print(f"\nDone! Inserted {len(categories)} categories and {len(all_products)} products into salessavvy database.")
print(f"Prices converted from USD to INR (×{USD_TO_INR})")
cursor.close()
db.close()
