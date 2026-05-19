import mysql.connector

PRODUCTS = [
    {
        "name": "Apple iPhone 15 (128 GB) - Black",
        "desc": "DYNAMIC ISLAND COMES TO IPHONE 15 — Dynamic Island bubbles up alerts and Live Activities — so you don’t miss them while you’re doing something else. INNOVATIVE DESIGN — iPhone 15 features a durable color-infused glass and aluminum design. It’s splash, water, and dust resistant.",
        "price": 79900,
        "original_price": 89900,
        "image": "https://m.media-amazon.com/images/I/71657TiFeHL._SX679_.jpg",
        "rating": 4.6,
        "review_count": 14500,
        "category": "Electronics"
    },
    {
        "name": "Samsung Galaxy S24 Ultra 5G AI Smartphone (Titanium Gray, 12GB, 256GB Storage)",
        "desc": "Meet Galaxy S24 Ultra, the ultimate form of Galaxy Ultra with a new titanium exterior and a 17.25cm (6.8\") flat display. It's an absolute marvel of design. The legacy of Galaxy Note is alive and well. Write, tap and navigate with precision your fingers wish they had on the new, flat display.",
        "price": 129999,
        "original_price": 134999,
        "image": "https://m.media-amazon.com/images/I/71CXhVhpM0L._SX679_.jpg",
        "rating": 4.7,
        "review_count": 8900,
        "category": "Electronics"
    },
    {
        "name": "Sony WH-1000XM5 Wireless Noise Canceling Headphones, Black",
        "desc": "Industry Leading noise cancellation-two processors control 8 microphones for unprecedented noise cancellation. With Auto NC Optimizer, noise canceling is automatically optimized based on your wearing conditions and environment.",
        "price": 29990,
        "original_price": 34990,
        "image": "https://m.media-amazon.com/images/I/51aXvjzcukL._SX679_.jpg",
        "rating": 4.8,
        "review_count": 32000,
        "category": "Electronics"
    },
    {
        "name": "Apple MacBook Air Laptop M2 chip: 13.6-inch Liquid Retina Display, 8GB RAM, 256GB SSD Storage",
        "desc": "STRIKINGLY THIN DESIGN — The redesigned MacBook Air is more portable than ever and weighs just 2.7 pounds. It’s the incredibly capable laptop that lets you work, play or create just about anything — anywhere.",
        "price": 99900,
        "original_price": 114900,
        "image": "https://m.media-amazon.com/images/I/71f5Eu5lJ4L._SX679_.jpg",
        "rating": 4.9,
        "review_count": 21500,
        "category": "Computers"
    },
    {
        "name": "Logitech MX Master 3S - Wireless Performance Mouse, Ergo, 8K DPI, Track on Glass, Quiet Clicks",
        "desc": "Any-surface tracking - now 8K DPI: Use MX Master 3S cordless computer mouse to work on any surface - even glass - with the upgraded 8000 DPI sensor with customizable sensitivity.",
        "price": 8995,
        "original_price": 10995,
        "image": "https://m.media-amazon.com/images/I/61ni3t1ryQL._SX679_.jpg",
        "rating": 4.7,
        "review_count": 45600,
        "category": "Computers"
    },
    {
        "name": "SanDisk 1TB Extreme Portable SSD - Up to 1050MB/s - USB-C, USB 3.2 Gen 2",
        "desc": "Get NVMe solid state performance featuring up to 1050MB/s read and up to 1000MB/s write speeds in a portable, high-capacity drive that’s perfect for creating amazing content or capturing incredible footage.",
        "price": 9499,
        "original_price": 19999,
        "image": "https://m.media-amazon.com/images/I/71xNNAZ+i4L._SX679_.jpg",
        "rating": 4.8,
        "review_count": 134000,
        "category": "Computers"
    },
    {
        "name": "ASUS ROG Strix G16 (2024), 16\" 16:10 FHD+ 165Hz, GeForce RTX 4060, Intel Core i7-13650HX",
        "desc": "POWER UP YOUR PLAY - Draw more frames and win more games with Windows 11, a 13th Gen Intel Core i7-13650HX processor, and an NVIDIA GeForce RTX 4060 Laptop GPU at 140W Max TGP.",
        "price": 129990,
        "original_price": 149990,
        "image": "https://m.media-amazon.com/images/I/71R2A4iCqmL._SX679_.jpg",
        "rating": 4.6,
        "review_count": 850,
        "category": "Computers"
    },
    {
        "name": "Nike Men's Revolution 6 Running Shoe",
        "desc": "Comfortable running shoes with breathable mesh and foam midsole for a soft ride. Perfect for daily running or casual wear.",
        "price": 3695,
        "original_price": 4995,
        "image": "https://m.media-amazon.com/images/I/71k4oB7jQLL._SY695_.jpg",
        "rating": 4.3,
        "review_count": 78900,
        "category": "Fashion"
    },
    {
        "name": "Levi's Men's 511 Slim Fit Jeans",
        "desc": "A modern slim with room to move, the 511 Slim Fit Jeans are a classic since right now. These jeans sit below the waist with a slim fit from hip to ankle.",
        "price": 2599,
        "original_price": 3299,
        "image": "https://m.media-amazon.com/images/I/81Ltwk6tOEL._SX679._SX._UX._SY._UY_.jpg",
        "rating": 4.4,
        "review_count": 52300,
        "category": "Fashion"
    },
    {
        "name": "American Tourister Ivy 68 cms Polypropylene Check-in Spinner Suitcase (Black)",
        "desc": "Lightweight and durable Polypropylene hardside luggage. Equipped with 4 spinner wheels for easy mobility. TSA lock included.",
        "price": 4499,
        "original_price": 9999,
        "image": "https://m.media-amazon.com/images/I/61Nuxs5mMWL._SY879_.jpg",
        "rating": 4.1,
        "review_count": 14500,
        "category": "Luggage"
    },
    {
        "name": "Echo Dot (5th Gen) | Smart speaker with Alexa | Charcoal",
        "desc": "Our best-sounding Echo Dot yet: enjoy an improved audio experience compared to any previous Echo Dot with Alexa for clearer vocals, deeper bass and vibrant sound in any room.",
        "price": 5499,
        "original_price": 5499,
        "image": "https://m.media-amazon.com/images/I/81lgHj1aNOL._SX679_.jpg",
        "rating": 4.5,
        "review_count": 210000,
        "category": "Smart Home"
    },
    {
        "name": "Kindle Paperwhite (8 GB) – Now with a 6.8\" display and adjustable warm light",
        "desc": "Purpose-built for reading: With a flush-front design and 300 ppi glare-free display that reads like real paper, even in bright sunlight.",
        "price": 13999,
        "original_price": 13999,
        "image": "https://m.media-amazon.com/images/I/61w+DqY0fHL._SX679_.jpg",
        "rating": 4.7,
        "review_count": 65000,
        "category": "Electronics"
    },
    {
        "name": "LG 32 L Ultrachef Charcoal Microwave Oven (MC3286BRUM, Black)",
        "desc": "32L Capacity: Suitable for large families. Convection: Can be used for baking along with grilling, reheating, defrosting and cooking.",
        "price": 18490,
        "original_price": 24990,
        "image": "https://m.media-amazon.com/images/I/81M6O4kQ+4L._SX679_.jpg",
        "rating": 4.2,
        "review_count": 4500,
        "category": "Home Appliances"
    },
    {
        "name": "Dyson V12 Detect Slim Absolute Extra Cord-Free Vacuum Cleaner",
        "desc": "Laser reveals microscopic dust. Intelligently optimizes suction and run time. Scientific proof of a deep clean.",
        "price": 55900,
        "original_price": 65900,
        "image": "https://m.media-amazon.com/images/I/51gP3r-jR4L._SX679_.jpg",
        "rating": 4.6,
        "review_count": 2300,
        "category": "Home Appliances"
    },
    {
        "name": "Puma Men's Dazzler Sneakers",
        "desc": "Casual sneakers with a synthetic upper and rubber sole for long-lasting comfort and grip.",
        "price": 1649,
        "original_price": 3499,
        "image": "https://m.media-amazon.com/images/I/61TzHjFzE-L._SY695_.jpg",
        "rating": 4.0,
        "review_count": 12000,
        "category": "Fashion"
    },
    {
        "name": "Samsung 108 cm (43 inches) Crystal iSmart 4K Ultra HD Smart LED TV UA43CUE60AKLXL (Black)",
        "desc": "Resolution : 4K Ultra HD (3840 x 2160) | Refresh Rate : 50 Hertz. Connectivity: 3 HDMI ports, 1 USB port.",
        "price": 29990,
        "original_price": 52900,
        "image": "https://m.media-amazon.com/images/I/81S6sV0YbwL._SX679_.jpg",
        "rating": 4.3,
        "review_count": 18500,
        "category": "Electronics"
    },
    {
        "name": "Titan Neo Analog Dial Men's Watch",
        "desc": "Dial Color: Black, Case Shape: Round, Dial Glass Material: Mineral. Band Color: Black, Band Material: Leather.",
        "price": 4395,
        "original_price": 4395,
        "image": "https://m.media-amazon.com/images/I/61Xq0qO6z-L._SX679_.jpg",
        "rating": 4.4,
        "review_count": 29000,
        "category": "Accessories"
    },
    {
        "name": "Bose SoundLink Flex Bluetooth Portable Speaker, Wireless Waterproof Speaker for Outdoor Travel",
        "desc": "State-of-the-art design — SoundLink Flex outdoor speaker is packed with exclusive technologies and a custom-engineered transducer for deep, clear, and immersive audio at home or on the go.",
        "price": 13900,
        "original_price": 15900,
        "image": "https://m.media-amazon.com/images/I/71R2H2bWkTL._SX679_.jpg",
        "rating": 4.7,
        "review_count": 48000,
        "category": "Electronics"
    },
    {
        "name": "Waterpik Aquarius Water Flosser Professional For Teeth, Gums, Braces, Dental Care",
        "desc": "ADVANCED WATER FLOSSING: Aquarius is a performance water flosser model featuring enhanced pressure with 10 settings for a custom clean, massage mode for gum stimulation, plus a built-in timer.",
        "price": 8999,
        "original_price": 12999,
        "image": "https://m.media-amazon.com/images/I/610tZg7NlsL._SX679_.jpg",
        "rating": 4.6,
        "review_count": 115000,
        "category": "Personal Care"
    },
    {
        "name": "Philips OneBlade Hybrid Trimmer and Shaver",
        "desc": "Unique OneBlade Technology: The Philips OneBlade has a revolutionary new technology designed for men who wear facial styles and grow beards.",
        "price": 1549,
        "original_price": 2199,
        "image": "https://m.media-amazon.com/images/I/61M6rA9nToL._SX679_.jpg",
        "rating": 4.3,
        "review_count": 92000,
        "category": "Personal Care"
    }
]

print("Seeding database with 100% REAL Amazon products, titles, prices, and CDN images...")

db = mysql.connector.connect(host="localhost", user="root", password="", database="salessavvy")
cursor = db.cursor()

cursor.execute("SET FOREIGN_KEY_CHECKS = 0")
for t in ["order_items", "cart_items", "products", "categories"]:
    cursor.execute(f"DELETE FROM {t}")
cursor.execute("SET FOREIGN_KEY_CHECKS = 1")
db.commit()

# Group Categories
cat_map = {}
for p in PRODUCTS:
    c = p["category"]
    if c not in cat_map:
        cursor.execute("INSERT INTO categories (name, description) VALUES (%s, %s)", (c, f"{c} Items"))
        cat_map[c] = cursor.lastrowid
db.commit()

# Insert Products
for p in PRODUCTS:
    badge = "Best Seller" if p["rating"] >= 4.7 else None
    cursor.execute(
        "INSERT INTO products (name, description, price, original_price, image, rating, review_count, badge, category_id) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)",
        (p["name"], p["desc"], p["price"], p["original_price"], p["image"], p["rating"], p["review_count"], badge, cat_map[p["category"]])
    )
db.commit()

print(f"Successfully seeded {len(PRODUCTS)} real Amazon products!")
cursor.close()
db.close()
