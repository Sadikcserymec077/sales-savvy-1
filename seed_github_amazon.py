import requests
import csv
import mysql.connector

# USD to INR
USD_TO_INR = 83

url = "https://raw.githubusercontent.com/luminati-io/Amazon-dataset-samples/main/amazon_products_sample.csv"
print("Downloading Amazon dataset...")
res = requests.get(url)

if res.status_code == 404:
    url = "https://raw.githubusercontent.com/bright-data/Amazon-dataset-samples/main/amazon_products_sample.csv"
    res = requests.get(url)

if res.status_code == 404:
    print("Could not find Bright Data dataset, trying another one...")
    url = "https://raw.githubusercontent.com/octaprice/ecommerce-product-dataset/master/ecommerce_product_dataset.csv"
    res = requests.get(url)

if res.status_code != 200:
    print("Failed to download CSV from all sources.")
    exit(1)

lines = res.text.splitlines()
reader = csv.DictReader(lines)

products = []
for row in reader:
    # Handle different column names between datasets
    title = row.get("title") or row.get("name") or row.get("Product Name")
    if not title: continue
    
    desc = row.get("description") or row.get("about_product") or title
    price_str = row.get("final_price") or row.get("price") or row.get("discounted_price") or "0"
    
    # Clean price
    import re
    price_match = re.search(r'[\d.,]+', price_str)
    if price_match:
        price_val = float(price_match.group(0).replace(',', ''))
    else:
        price_val = 19.99
    
    price_inr = round(price_val * USD_TO_INR)
    
    rating_str = row.get("rating") or row.get("average_rating") or "4.0"
    try:
        rating = float(rating_str.split()[0])
    except:
        rating = 4.0
        
    image_url = row.get("image_url") or row.get("img_link") or row.get("image") or ""
    category = row.get("root_bs_rank") or row.get("category") or "General"
    
    if "amazon" not in image_url and "media" not in image_url and "http" in image_url:
        pass # keep it
    elif not image_url:
        image_url = "https://via.placeholder.com/400x400?text=" + title.split()[0]
        
    products.append({
        "name": title[:255],
        "desc": desc[:1000],
        "price": price_inr,
        "original_price": price_inr + 500,
        "image": image_url[:500],
        "rating": rating,
        "category": category[:255]
    })
    if len(products) >= 100:
        break

print(f"Parsed {len(products)} products from Kaggle/GitHub dataset!")

# Insert into database
db = mysql.connector.connect(host="localhost", user="root", password="", database="salessavvy")
cursor = db.cursor()

cursor.execute("SET FOREIGN_KEY_CHECKS = 0")
for t in ["order_items", "cart_items", "products", "categories"]:
    cursor.execute(f"DELETE FROM {t}")
cursor.execute("SET FOREIGN_KEY_CHECKS = 1")
db.commit()

# Insert Categories
cat_map = {}
for p in products:
    c = p["category"]
    if c not in cat_map:
        cursor.execute("INSERT INTO categories (name, description) VALUES (%s, %s)", (c, f"{c} products"))
        cat_map[c] = cursor.lastrowid
db.commit()

# Insert Products
for p in products:
    cursor.execute(
        "INSERT INTO products (name, description, price, original_price, image, rating, review_count, badge, category_id) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)",
        (p["name"], p["desc"], p["price"], p["original_price"], p["image"], p["rating"], 120, None, cat_map[p["category"]])
    )
db.commit()

print("Successfully seeded the database with the Amazon CSV dataset!")
cursor.close()
db.close()
