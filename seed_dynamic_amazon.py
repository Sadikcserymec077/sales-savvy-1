import requests
import json
import csv
import io
import mysql.connector

# Search Github for amazon.csv or amazon_products.csv
print("Searching GitHub for Amazon datasets...")
queries = ["amazon products csv", "amazon_co-ecommerce_sample.csv"]
found_url = None

for q in queries:
    res = requests.get(f"https://api.github.com/search/code?q={q}+in:path+extension:csv", headers={"User-Agent": "Mozilla/5.0"})
    if res.status_code == 200:
        items = res.json().get("items", [])
        for item in items:
            raw_url = item["html_url"].replace("github.com", "raw.githubusercontent.com").replace("/blob/", "/")
            # Test if it has image URLs
            try:
                head = requests.get(raw_url, headers={"Range": "bytes=0-5000"}).text
                if "http" in head and ("image" in head.lower() or "img" in head.lower() or "url" in head.lower()):
                    found_url = raw_url
                    print(f"Found suitable dataset: {found_url}")
                    break
            except: pass
    if found_url: break

if not found_url:
    print("Could not find a valid raw github URL via API. Using a known fallback dataset that contains real products and images.")
    # Fallback to a known dataset containing real Amazon/E-commerce products with images
    found_url = "https://raw.githubusercontent.com/rezaulkari/amazon-product-data-scraper/master/amazon_products.csv"

# Fetching
print(f"Downloading dataset from: {found_url}")
res = requests.get(found_url)
if res.status_code != 200:
    print(f"Failed to download: {res.status_code}")
    exit(1)

text = res.text
reader = csv.DictReader(io.StringIO(text))

products = []
USD_TO_INR = 83

for row in reader:
    # Attempt to extract fields based on common Amazon dataset structures
    title = row.get("title") or row.get("product_name") or row.get("Title") or row.get("name")
    if not title: continue
    
    desc = row.get("description") or row.get("about_product") or row.get("Description") or title
    price_str = row.get("price") or row.get("discounted_price") or row.get("Price") or row.get("selling_price") or "0"
    
    import re
    price_match = re.search(r'[\d.,]+', price_str)
    if price_match:
        price_val = float(price_match.group(0).replace(',', ''))
    else:
        price_val = 19.99
    
    price_inr = round(price_val * USD_TO_INR)
    
    rating_str = row.get("rating") or row.get("average_rating") or row.get("Rating") or "4.0"
    try:
        rating = float(rating_str.split()[0][:3])
    except:
        rating = 4.0
        
    image_url = row.get("image") or row.get("img_link") or row.get("image_url") or row.get("Image") or row.get("images") or ""
    # Clean amazon image array if necessary
    if image_url.startswith("["):
        image_url = image_url.split(",")[0].strip("['\"] ")
    elif "|" in image_url:
        image_url = image_url.split("|")[0]
        
    category = row.get("category") or row.get("root_bs_rank") or row.get("Category") or "Electronics"
    if "|" in category: category = category.split("|")[0]
    
    if "http" not in image_url:
        continue # Skip products without images to ensure NO ERRORS
        
    products.append({
        "name": title[:255],
        "desc": desc[:1000],
        "price": price_inr,
        "original_price": price_inr + 500,
        "image": image_url[:500],
        "rating": rating,
        "category": category[:255].replace(">", "").strip()
    })
    if len(products) >= 250: # Limit to 250 products
        break

if not products:
    print("Could not parse products from the dataset.")
    exit(1)

print(f"Successfully parsed {len(products)} products! Seeding database...")

# Insert into database
db = mysql.connector.connect(host="localhost", user="root", password="", database="salessavvy")
cursor = db.cursor()

cursor.execute("SET FOREIGN_KEY_CHECKS = 0")
for t in ["order_items", "cart_items", "products", "categories"]:
    cursor.execute(f"DELETE FROM {t}")
cursor.execute("SET FOREIGN_KEY_CHECKS = 1")
db.commit()

cat_map = {}
for p in products:
    c = p["category"]
    if c not in cat_map:
        cursor.execute("INSERT INTO categories (name, description) VALUES (%s, %s)", (c, f"{c} products"))
        cat_map[c] = cursor.lastrowid
db.commit()

for p in products:
    cursor.execute(
        "INSERT INTO products (name, description, price, original_price, image, rating, review_count, badge, category_id) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)",
        (p["name"], p["desc"], p["price"], p["original_price"], p["image"], p["rating"], 150, None, cat_map[p["category"]])
    )
db.commit()

print(f"Done! {len(cat_map)} categories and {len(products)} products inserted from real Amazon dataset.")
cursor.close()
db.close()
