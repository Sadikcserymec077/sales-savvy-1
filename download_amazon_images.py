import os
import requests
import mysql.connector
import time

frontend_public_dir = "/Users/naveenmydur/Developer/sales_savvy/sales-savvy-frontend/public/products"
os.makedirs(frontend_public_dir, exist_ok=True)

# Connect to database to get current products
db = mysql.connector.connect(host="localhost", user="root", password="", database="salessavvy")
cursor = db.cursor(dictionary=True)

cursor.execute("SELECT id, image FROM products")
products = cursor.fetchall()

print(f"Downloading images for {len(products)} products...")

headers = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept": "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
    "Referer": "https://www.amazon.com/"
}

success_count = 0

for p in products:
    p_id = p["id"]
    img_url = p["image"]
    
    # Skip if already a local path
    if img_url.startswith("/products/"):
        continue
        
    local_filename = f"{p_id}.jpg"
    local_filepath = os.path.join(frontend_public_dir, local_filename)
    
    try:
        # Download image
        res = requests.get(img_url, headers=headers, timeout=10)
        if res.status_code == 200:
            with open(local_filepath, "wb") as f:
                f.write(res.content)
            
            # Update database to point to local image
            local_url = f"/products/{local_filename}"
            update_cursor = db.cursor()
            update_cursor.execute("UPDATE products SET image = %s WHERE id = %s", (local_url, p_id))
            db.commit()
            update_cursor.close()
            success_count += 1
            print(f"✅ Downloaded {p_id}: {img_url}")
        else:
            print(f"❌ Failed to download {p_id}: HTTP {res.status_code}")
    except Exception as e:
        print(f"❌ Error downloading {p_id}: {e}")
        
    # Be nice to Amazon's servers
    time.sleep(0.5)

print(f"\nDone! Successfully downloaded and linked {success_count} images locally.")
cursor.close()
db.close()
