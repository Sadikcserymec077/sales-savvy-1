from datasets import load_dataset
import mysql.connector

print("Loading official Amazon dataset from Hugging Face...")
# We use streaming so we don't download the entire multi-GB dataset
dataset = load_dataset("McAuley-Lab/Amazon-Reviews-2023", "raw_meta_Electronics", split="full", streaming=True, trust_remote_code=True)

products = []
USD_TO_INR = 83

print("Filtering for items with valid high-res images and pricing...")
for item in dataset:
    title = item.get("title")
    if not title: continue
    
    images = item.get("images", [])
    if not images: continue
    
    # Try to get the best image
    img_url = None
    for img in images:
        if img.get("hi_res"):
            img_url = img["hi_res"]
            break
        elif img.get("large"):
            img_url = img["large"]
            break
            
    if not img_url: continue
    if "images/I/" not in img_url: continue # ensure it looks like a real amazon image
    
    price_str = item.get("price")
    if not price_str: continue
    
    try:
        price_val = float(price_str.replace("$", "").replace(",", ""))
    except:
        continue # skip items without clear price
        
    price_inr = round(price_val * USD_TO_INR)
    
    # Description
    features = item.get("features", [])
    desc_list = item.get("description", [])
    if features:
        desc = " ".join(features)
    elif desc_list:
        desc = " ".join(desc_list)
    else:
        desc = title
        
    rating = item.get("average_rating", 4.5)
    reviews = item.get("rating_number", 100)
    
    cat_list = item.get("categories", [])
    category = "Electronics"
    if len(cat_list) > 1:
        category = cat_list[1] # e.g. "Computers & Accessories"
        
    products.append({
        "name": title[:255],
        "desc": desc[:1000],
        "price": price_inr,
        "original_price": price_inr + 1500,
        "image": img_url[:500],
        "rating": rating,
        "review_count": reviews,
        "category": category[:255]
    })
    
    if len(products) >= 150: # Grab top 150 perfect products
        break

print(f"Found {len(products)} perfect Amazon products. Seeding database...")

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
        cursor.execute("INSERT INTO categories (name, description) VALUES (%s, %s)", (c, f"Real Amazon {c}"))
        cat_map[c] = cursor.lastrowid
db.commit()

for p in products:
    badge = "Amazon's Choice" if p["rating"] >= 4.5 and p["review_count"] > 1000 else None
    cursor.execute(
        "INSERT INTO products (name, description, price, original_price, image, rating, review_count, badge, category_id) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)",
        (p["name"], p["desc"], p["price"], p["original_price"], p["image"], p["rating"], p["review_count"], badge, cat_map[p["category"]])
    )
db.commit()

print("Successfully seeded the database from the authentic Amazon 2023 dataset!")
cursor.close()
db.close()
