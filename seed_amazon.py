import requests, mysql.connector, json

# Categories to EXCLUDE (grocery/blinkit-style)
EXCLUDE_CATS = {"groceries","kitchen-accessories","vehicle","motorcycle","home-decoration","tops"}

# Fetch all DummyJSON products for images
print("Fetching DummyJSON products for images...")
all_prods = []
skip = 0
while True:
    r = requests.get(f"https://dummyjson.com/products?limit=30&skip={skip}")
    d = r.json()
    all_prods.extend(d["products"])
    skip += 30
    if skip >= d["total"]: break
print(f"Fetched {len(all_prods)} products")

# Group images by category
cat_images = {}
for p in all_prods:
    c = p["category"]
    if c not in EXCLUDE_CATS:
        cat_images.setdefault(c, []).append(p.get("thumbnail", p["images"][0] if p["images"] else ""))

# ========== CURATED 2025-2026 PRODUCT DATA ==========
# Format: (name, desc, price_inr, original_price_inr, rating, reviews, badge)
PRODUCTS = {
"Smartphones": [
("iPhone 16 Pro Max 256GB","Apple's flagship with A18 Pro chip, 48MP camera system, titanium design and all-day battery life",159999,179999,4.8,12450,"Best Seller"),
("Samsung Galaxy S25 Ultra","Samsung's premium phone with Snapdragon 8 Elite, S Pen, 200MP camera and 6.9-inch Dynamic AMOLED",134999,149999,4.7,8920,"Top Rated"),
("OnePlus 13 5G","Flagship killer with Snapdragon 8 Elite, 6000mAh battery, Hasselblad camera and 120Hz display",69999,74999,4.6,6540,None),
("Google Pixel 9 Pro","Google's AI-powered phone with Tensor G4, 50MP triple camera, 7 years of updates",109999,119999,4.5,4230,None),
("iPhone 16 128GB","A18 chip, 48MP Fusion camera, Action button, USB-C and vibrant 6.1-inch Super Retina display",89999,99999,4.7,15600,"Best Seller"),
("Samsung Galaxy A55 5G","Mid-range champion with Super AMOLED display, 50MP OIS camera and IP67 water resistance",34999,39999,4.3,9870,None),
("Nothing Phone 3","Unique Glyph interface, Snapdragon 8s Gen 4, 50MP dual camera with clean Nothing OS",39999,44999,4.4,3210,None),
("Xiaomi 15 Pro","Leica optics, Snapdragon 8 Elite, 50MP triple camera, 120W HyperCharge and AMOLED display",49999,54999,4.5,5430,None),
("Vivo X200 Pro 5G","ZEISS co-engineered camera system, MediaTek Dimensity 9400, 200MP telephoto lens",89999,99999,4.6,2870,None),
("Realme GT 7 Pro","Snapdragon 8 Elite, 6500mAh battery, 120W SUPERVOOC charge, 50MP Sony IMX890 sensor",44999,49999,4.4,4560,"Hot Deal"),
],
"Laptops": [
("Apple MacBook Air M4 15-inch","M4 chip, 18GB unified memory, 512GB SSD, Liquid Retina display, 18-hour battery",149999,164999,4.9,7830,"Best Seller"),
("Dell XPS 16 (2025)","Intel Core Ultra 9, 32GB RAM, 1TB SSD, 16-inch 4K OLED touchscreen, Thunderbolt 4",179999,199999,4.6,3240,None),
("HP Spectre x360 16","Intel Core Ultra 7, 16GB RAM, 1TB SSD, 2-in-1 convertible with OLED display",169999,184999,4.5,2560,None),
("Lenovo ThinkPad X1 Carbon Gen 12","Intel Core Ultra 7, 16GB RAM, 512GB SSD, 14-inch 2.8K OLED, MIL-STD-810H",189999,209999,4.7,4120,"Top Rated"),
("ASUS ROG Zephyrus G16 (2025)","Intel Core Ultra 9, RTX 5080, 32GB RAM, 16-inch 240Hz OLED, for serious gaming",199999,224999,4.8,5670,"Best Seller"),
],
"Tablets": [
("Apple iPad Air M3 11-inch","M3 chip, 128GB, Liquid Retina display, Apple Pencil Pro support, Wi-Fi 6E",74999,84999,4.8,6540,"Best Seller"),
("Samsung Galaxy Tab S10 Ultra","Snapdragon 8 Gen 3, 14.6-inch Dynamic AMOLED, 256GB, S Pen included",109999,124999,4.6,3210,None),
("iPad Mini 7th Gen","A17 Pro chip, 8.3-inch Liquid Retina, Apple Pencil support, portable powerhouse",54999,59999,4.7,4890,None),
("OnePlus Pad 2","Snapdragon 8 Gen 3, 12.1-inch 3K display, 9510mAh battery, Stylo pen support",39999,44999,4.5,2340,None),
],
"Mens Watches": [
("Apple Watch Ultra 3","Rugged titanium case, 36-hour battery, precision dual-frequency GPS, dive computer",89999,99999,4.9,8760,"Best Seller"),
("Samsung Galaxy Watch 7","Wear OS, BioActive sensor, sleep tracking, sapphire crystal, titanium build",34999,39999,4.5,5430,None),
("Fossil Gen 6 Hybrid","E-ink always-on display, SpO2 sensor, 2-week battery, classic watch aesthetics",24999,29999,4.3,3120,None),
("Titan Smart Pro 2","1.43-inch AMOLED, SingleSync BT calling, 100+ sports modes, 7-day battery",14999,17999,4.4,6780,None),
("Noise ColorFit Pro 6 Max","1.96-inch AMOLED, BT calling, heart rate monitor, 150+ watch faces",4999,6999,4.2,12340,"Hot Deal"),
],
"Womens Watches": [
("Apple Watch Series 10","Thinnest Apple Watch ever, health sensors, always-on Retina, crash detection",49999,54999,4.8,9870,"Best Seller"),
("Daniel Wellington Petite 28mm","Minimalist Swedish design, interchangeable straps, Japanese quartz movement",12999,16999,4.5,4560,None),
("Fossil Stella Multifunction","Rose gold-tone stainless steel, crystal accents, date display, water resistant",11999,14999,4.4,3210,None),
("Titan Raga Viva","Elegant analog watch with mother of pearl dial, brass case, leather strap",7999,9999,4.3,5670,None),
("Fastrack Stunners 3.0","Bold design, water resistant, mineral glass, stainless steel case",3499,4499,4.1,8900,None),
],
"Mens Shirts": [
("Allen Solly Slim Fit Formal Shirt","Premium cotton formal shirt, wrinkle-free fabric, spread collar, perfect for office",2499,3299,4.4,7650,None),
("US Polo Assn Oxford Shirt","Classic button-down oxford, 100% cotton, embroidered logo, casual-formal versatile",1999,2799,4.3,9870,None),
("Peter England Premium Linen","Pure linen shirt, breathable fabric, regular fit, perfect for Indian summers",2999,3999,4.5,5430,"Top Rated"),
("Van Heusen Slim Fit Checked","Slim fit checked pattern, wrinkle-resistant, full sleeves, business casual",2799,3499,4.2,4120,None),
("Raymond Ethnic Kurta","Premium cotton kurta, traditional design, comfortable fit for festive occasions",3999,5499,4.6,3210,None),
],
"Mens Shoes": [
("Nike Air Max Dn 2025","Revolutionary Dynamic Air cushioning, breathable Flyknit upper, bold colorways",14999,17999,4.7,6540,"Top Rated"),
("Adidas Ultraboost Light 2025","BOOST midsole, Primeknit+ upper, Continental rubber outsole, all-day comfort",16999,19999,4.8,8760,"Best Seller"),
("Woodland ProPlanet Derby","Genuine leather, eco-friendly construction, rugged outsole, adventure-ready",6499,7999,4.5,12340,None),
("Puma RS-X Efekt","Retro-futuristic design, RS cushioning, mesh upper, street style staple",8999,11999,4.3,4560,"Hot Deal"),
("Red Tape Formal Oxford","Premium leather, classic oxford style, cushioned insole, office essential",3999,5499,4.4,7890,None),
],
"Womens Dresses": [
("Anita Dongre Printed A-Line Kurta","Premium cotton, traditional block print, flared silhouette, festive ready",6999,8999,4.7,3450,"Top Rated"),
("Biba Cotton Palazzo Set","Comfortable cotton set, palazzo pants with kurta, ethnic prints, daily wear",2999,3999,4.4,8760,None),
("Global Desi Maxi Dress","Bohemian print maxi dress, viscose fabric, tiered design, summer essential",3499,4999,4.3,5670,None),
("W Ethnic Printed Kurta","Contemporary ethnic design, regular fit, A-line cut, office to festive transition",1999,2799,4.2,12340,None),
("FabIndia Handwoven Silk Saree","Pure handwoven silk, traditional motifs, includes blouse piece, wedding ready",8999,12999,4.8,2340,"Best Seller"),
],
"Womens Bags": [
("Lavie Betula Medium Tote","Faux leather, structured tote, multiple compartments, detachable sling strap",2999,4499,4.4,9870,None),
("Hidesign Leather Satchel","Genuine leather, vintage finish, brass hardware, handcrafted in India",7999,9999,4.6,3210,"Top Rated"),
("Caprese Ellis Sling Bag","Compact sling bag, faux leather, adjustable strap, perfect for daily use",1799,2499,4.2,6540,None),
("Baggit Structured Handbag","Cruelty-free materials, structured design, zip closure, work-ready",3499,4999,4.3,5430,None),
("Wildcraft Trekking Backpack 45L","45-litre capacity, rain cover, padded back panel, trekking and travel",4999,6999,4.7,8760,"Best Seller"),
],
"Womens Shoes": [
("Nike Air Zoom Pegasus 41 Women","Responsive ZoomX foam, breathable mesh, running and training shoe",12999,14999,4.7,7650,"Top Rated"),
("Metro Embellished Block Heels","Block heels, embellished design, cushioned footbed, party and festive wear",4499,5999,4.3,4560,None),
("Clarks Cloudsteppers Wedge","Ultra-lightweight, OrthoLite footbed, slip-on wedge, all-day comfort",6999,8999,4.6,3210,None),
("Bata Casual Sneakers","Canvas upper, rubber sole, versatile design, everyday casual wear",1999,2799,4.1,12340,None),
("Catwalk Stiletto Heels","Pointed toe stiletto, patent finish, 4-inch heel, elegant evening wear",3999,5499,4.4,5670,None),
],
"Sunglasses": [
("Ray-Ban Aviator Classic RB3025","Iconic pilot shape, crystal green lenses, gold frame, UV400 protection",14999,17999,4.8,15600,"Best Seller"),
("Oakley Holbrook OO9102","Plutonite lenses, O-Matter frame, prizm lens technology, sporty style",12999,16999,4.6,6540,None),
("Vincent Chase Wayfarer","Polarized lenses, acetate frame, classic wayfarer shape, budget premium",1499,2499,4.3,23450,"Hot Deal"),
("Fastrack Power UV Protected","Stylish frames, UV protection, lightweight, trendy designs for young adults",999,1499,4.1,34560,None),
("Carrera Champion 65","Oversized navigator, gradient lenses, lightweight metal frame, Italian design",9999,12999,4.5,4560,None),
],
"Mobile Accessories": [
("Apple AirPods Pro 3","Adaptive Audio, personalized spatial audio, H3 chip, MagSafe charging case",24999,27999,4.8,18760,"Best Seller"),
("Samsung Galaxy Buds 3 Pro","Intelligent ANC, 360 Audio, blade design, 2-way speakers, seamless Galaxy",19999,22999,4.6,7650,None),
("Anker 65W USB-C Charger","GaN II technology, compact design, dual USB-C ports, universal fast charging",2999,3999,4.7,12340,"Top Rated"),
("Spigen Tough Armor Case iPhone 16","Military-grade protection, kickstand, dual layer, precision cutouts",1999,2799,4.5,8760,None),
("Sony WH-1000XM6 Headphones","Industry-leading ANC, 40-hour battery, multipoint, LDAC Hi-Res Audio",29999,34999,4.9,9870,"Best Seller"),
("JBL Charge 5 Wi-Fi Speaker","PartyBoost, IP67 waterproof, 20-hour battery, Wi-Fi + Bluetooth",14999,17999,4.6,6540,None),
("Samsung 25W Super Fast Charger","Original Samsung charger, USB-C, compatible with Galaxy S25 series",1499,1999,4.4,15600,None),
("boAt Rockerz 551ANC","Hybrid ANC, 100-hour playback, 40mm drivers, foldable design, BT 5.3",2999,4999,4.3,23450,"Hot Deal"),
("Apple MagSafe Charger","15W wireless charging, perfect alignment with iPhone, Qi2 compatible",4999,5499,4.6,8760,None),
("Belkin 3-in-1 Wireless Charger","MagSafe compatible, Apple Watch charger, AirPods pad, nightstand mode",8999,11999,4.5,3450,None),
],
"Sports Accessories": [
("Fitbit Charge 6","Advanced health metrics, built-in GPS, Google apps, 7-day battery, swim-proof",12999,16999,4.5,8760,None),
("Yonex Nanoflare 800 Racquet","Ultra-lightweight badminton racquet, Torayca M40X frame, Sonic Flare system",8999,11999,4.7,3210,"Top Rated"),
("Nike Dri-FIT Running T-Shirt","Moisture-wicking fabric, reflective elements, lightweight, all-season running",2499,3499,4.4,12340,None),
("Boldfit Adjustable Dumbbells 20kg","5-in-1 adjustable weight, anti-slip grip, home gym essential, space-saving",6999,9999,4.6,5670,None),
("Nivia Storm Football Size 5","Machine stitched, PVC material, FIFA basic approved, all-surface play",799,1299,4.2,15600,None),
("Strauss Yoga Mat 6mm Anti-Skid","Extra thick NBR foam, anti-skid surface, carrying strap, multiple colors",1499,2499,4.3,18760,"Hot Deal"),
("Cosco Cricket Bat English Willow","Grade A English willow, thick edges, round handle, tournament quality",5999,7999,4.5,4560,None),
("Under Armour Gym Gloves","HeatGear fabric, strategic padding, pull-tab closure, weight training",1999,2999,4.3,6540,None),
],
"Fragrances": [
("Park Avenue Voyage Eau de Parfum","Fresh aquatic notes with woody base, long-lasting, 100ml bottle",799,1299,4.3,12340,None),
("Davidoff Cool Water EDT 125ml","Iconic fresh aquatic fragrance, lavender and mint notes, for men",3499,4999,4.6,8760,"Top Rated"),
("Forest Essentials Sandalwood EDP","Pure Indian sandalwood, ayurvedic luxury, warm woody notes, 50ml",4999,5999,4.7,3210,None),
("Guess Seductive Homme EDT","Sensual blend of mandarin and vanilla, modern masculine scent, 100ml",2999,3999,4.4,5670,None),
("Skinn by Titan Celeste for Women","Floral-fruity fragrance, jasmine and peach notes, premium Indian perfume",1999,2799,4.5,7890,None),
],
"Beauty": [
("Maybelline Fit Me Foundation","Matte + poreless finish, SPF 22, available in 40 shades, lightweight",599,799,4.4,23450,None),
("Lakme 9to5 Primer + Matte Lip","Transfer-proof, 16-hour stay, enriched with vitamin E, work-ready",499,699,4.3,18760,None),
("MAC Retro Matte Lipstick Ruby Woo","Iconic blue-red shade, long-wearing, intense color payoff, cult classic",1950,2200,4.8,34560,"Best Seller"),
("Nykaa Eyes On Me Kajal","24-hour smudge-proof, waterproof, ophthalmologically tested, intense black",349,499,4.2,28900,None),
("Charlotte Tilbury Flawless Filter","Hollywood-inspired glow, buildable coverage, hydrating primer-highlighter",3999,4499,4.7,6540,"Top Rated"),
],
"Skin Care": [
("Minimalist 10% Niacinamide Serum","Controls oil, reduces pores, brightens skin, fragrance-free, Indian brand",599,799,4.5,34560,"Best Seller"),
("Cetaphil Gentle Skin Cleanser 500ml","Soap-free, hypoallergenic, dermatologist recommended, for sensitive skin",899,1099,4.6,28900,None),
("The Ordinary Hyaluronic Acid 2%","Multi-depth hydration, lightweight serum, vegan, cruelty-free formula",1299,1599,4.4,15600,None),
],
"Womens Jewellery": [
("Tanishq 18K Gold Stud Earrings","Certified 18K gold, minimalist design, lightweight daily wear, hallmarked",15999,18999,4.8,3210,"Best Seller"),
("Swarovski Sparkling Dance Necklace","Crystal pendant, rhodium plated, iconic swan design, gifting perfect",8999,11999,4.6,4560,None),
("Giva Sterling Silver Ring","925 sterling silver, adjustable ring, zirconia stones, anti-tarnish",1499,2499,4.4,12340,"Hot Deal"),
],
"Furniture": [
("Wakefit Orthopaedic Memory Foam Mattress","8-inch king size, 7-zone support, CertiPUR certified, 10-year warranty",14999,24999,4.6,18760,"Best Seller"),
("IKEA KALLAX Shelf Unit","4x4 storage unit, oak effect, versatile use, easy assembly",12999,14999,4.5,6540,None),
("Urban Ladder Malabar Study Table","Solid wood, compact design, cable management, work from home essential",18999,24999,4.4,4560,None),
("Nilkamal Freedom Mini Shoe Cabinet","Compact plastic cabinet, weather-resistant, 5-shelf, easy maintenance",3999,5999,4.2,12340,"Hot Deal"),
("Godrej Interio Ace Office Chair","Ergonomic design, lumbar support, adjustable height, 3-year warranty",11999,16999,4.5,7890,None),
],
}

# ===== DATABASE INSERT =====
db = mysql.connector.connect(host="localhost", user="root", password="", database="salessavvy")
cursor = db.cursor()

print("Clearing old data...")
cursor.execute("SET FOREIGN_KEY_CHECKS = 0")
for t in ["order_items","cart_items","products","categories"]:
    cursor.execute(f"DELETE FROM {t}")
cursor.execute("SET FOREIGN_KEY_CHECKS = 1")
db.commit()

# Insert categories
print("Inserting categories...")
cat_descs = {
    "Smartphones":"Latest smartphones from Apple, Samsung, OnePlus and more",
    "Laptops":"High-performance laptops for work, gaming and creativity",
    "Tablets":"iPads, Samsung tablets and more for productivity on the go",
    "Mens Watches":"Premium watches and smartwatches for men",
    "Womens Watches":"Elegant watches and smartwatches for women",
    "Mens Shirts":"Formal and casual shirts from top brands",
    "Mens Shoes":"Sneakers, formal shoes and boots for men",
    "Womens Dresses":"Kurtas, sarees, dresses and ethnic wear",
    "Womens Bags":"Handbags, totes, slings and backpacks",
    "Womens Shoes":"Heels, sneakers, flats and sandals for women",
    "Sunglasses":"UV-protected sunglasses from Ray-Ban, Oakley and more",
    "Mobile Accessories":"Earbuds, chargers, cases and audio accessories",
    "Sports Accessories":"Fitness gear, sports equipment and activewear",
    "Fragrances":"Perfumes and deodorants for men and women",
    "Beauty":"Makeup, cosmetics and beauty essentials",
    "Skin Care":"Serums, moisturizers and skincare routines",
    "Womens Jewellery":"Gold, silver and designer jewellery",
    "Furniture":"Mattresses, desks, chairs and home furniture",
}
cat_id_map = {}
for cat_name in PRODUCTS.keys():
    desc = cat_descs.get(cat_name, f"{cat_name} products")
    cursor.execute("INSERT INTO categories (name, description) VALUES (%s, %s)", (cat_name, desc))
    cat_id_map[cat_name] = cursor.lastrowid
db.commit()

# Map DummyJSON category slugs to our category names for images
slug_to_name = {
    "smartphones":"Smartphones","laptops":"Laptops","tablets":"Tablets",
    "mens-watches":"Mens Watches","womens-watches":"Womens Watches",
    "mens-shirts":"Mens Shirts","mens-shoes":"Mens Shoes",
    "womens-dresses":"Womens Dresses","womens-bags":"Womens Bags",
    "womens-shoes":"Womens Shoes","sunglasses":"Sunglasses",
    "mobile-accessories":"Mobile Accessories","sports-accessories":"Sports Accessories",
    "fragrances":"Fragrances","beauty":"Beauty","skin-care":"Skin Care",
    "womens-jewellery":"Womens Jewellery","furniture":"Furniture",
}

# Build image pool per category
image_pool = {}
for slug, imgs in cat_images.items():
    name = slug_to_name.get(slug)
    if name:
        image_pool[name] = imgs

# Insert products
print("Inserting products...")
total = 0
for cat_name, prods in PRODUCTS.items():
    imgs = image_pool.get(cat_name, [])
    cat_id = cat_id_map[cat_name]
    for i, (name, desc, price, orig_price, rating, reviews, badge) in enumerate(prods):
        img = imgs[i % len(imgs)] if imgs else "https://via.placeholder.com/400x400?text=Product"
        cursor.execute(
            "INSERT INTO products (name, description, price, original_price, image, rating, review_count, badge, category_id) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s)",
            (name, desc, price, orig_price, img, rating, reviews, badge, cat_id)
        )
        total += 1
db.commit()

print(f"\nDone! Inserted {len(PRODUCTS)} categories and {total} products.")
print("All products are curated 2025-2026 models with realistic INR pricing.")
cursor.close()
db.close()
