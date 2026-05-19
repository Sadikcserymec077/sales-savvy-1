package com.salessavvy.config;

import com.salessavvy.model.*;
import com.salessavvy.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Seeds the database with initial categories, products (from DummyJSON data), and demo users
 * on first startup (only if the products table is empty).
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (productRepository.count() > 0) {
            log.info("Database already seeded. Skipping.");
            return;
        }

        log.info("Seeding database with DummyJSON product data...");

        // ===== Categories (mapped from DummyJSON categories) =====
        Category beauty = categoryRepository.save(Category.builder().name("Beauty").description("Cosmetics, skincare and beauty essentials").build());
        Category fragrances = categoryRepository.save(Category.builder().name("Fragrances").description("Perfumes and colognes from top brands").build());
        Category furniture = categoryRepository.save(Category.builder().name("Furniture").description("Premium furniture for home and office").build());
        Category groceries = categoryRepository.save(Category.builder().name("Groceries").description("Fresh food, beverages and daily essentials").build());

        // ===== Products from DummyJSON =====
        List<Product> products = List.of(
            // ----- Beauty (5 products) -----
            Product.builder().name("Essence Mascara Lash Princess").description("The Essence Mascara Lash Princess is a popular mascara known for its volumizing and lengthening effects. Achieve dramatic lashes with this long-lasting and cruelty-free formula.").price(9.99).originalPrice(11.16).image("https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/1.webp").rating(2.56).reviewCount(99).badge(null).category(beauty).build(),
            Product.builder().name("Eyeshadow Palette with Mirror").description("The Eyeshadow Palette with Mirror offers a versatile range of eyeshadow shades for creating stunning eye looks. With a built-in mirror, it's convenient for on-the-go makeup application.").price(19.99).originalPrice(24.43).image("https://cdn.dummyjson.com/product-images/beauty/eyeshadow-palette-with-mirror/1.webp").rating(2.86).reviewCount(34).badge(null).category(beauty).build(),
            Product.builder().name("Powder Canister").description("The Powder Canister is a finely milled setting powder designed to set makeup and control shine. With a lightweight and translucent formula, it provides a smooth and matte finish.").price(14.99).originalPrice(16.63).image("https://cdn.dummyjson.com/product-images/beauty/powder-canister/1.webp").rating(4.64).reviewCount(89).badge("Top Rated").category(beauty).build(),
            Product.builder().name("Red Lipstick").description("The Red Lipstick is a classic and bold choice for adding a pop of color to your lips. With a creamy and pigmented formula, it provides a vibrant and long-lasting finish.").price(12.99).originalPrice(14.78).image("https://cdn.dummyjson.com/product-images/beauty/red-lipstick/1.webp").rating(4.36).reviewCount(91).badge(null).category(beauty).build(),
            Product.builder().name("Red Nail Polish").description("The Red Nail Polish offers a rich and glossy red hue for vibrant and polished nails. With a quick-drying formula, it provides a salon-quality finish at home.").price(8.99).originalPrice(10.15).image("https://cdn.dummyjson.com/product-images/beauty/red-nail-polish/1.webp").rating(4.32).reviewCount(79).badge(null).category(beauty).build(),

            // ----- Fragrances (5 products) -----
            Product.builder().name("Calvin Klein CK One").description("CK One by Calvin Klein is a classic unisex fragrance, known for its fresh and clean scent. It's a versatile fragrance suitable for everyday wear.").price(49.99).originalPrice(50.95).image("https://cdn.dummyjson.com/product-images/fragrances/calvin-klein-ck-one/1.webp").rating(4.37).reviewCount(29).badge(null).category(fragrances).build(),
            Product.builder().name("Chanel Coco Noir Eau De").description("Coco Noir by Chanel is an elegant and mysterious fragrance, featuring notes of grapefruit, rose, and sandalwood. Perfect for evening occasions.").price(129.99).originalPrice(155.66).image("https://cdn.dummyjson.com/product-images/fragrances/chanel-coco-noir-eau-de/1.webp").rating(4.26).reviewCount(58).badge("Premium").category(fragrances).build(),
            Product.builder().name("Dior J'adore").description("J'adore by Dior is a luxurious and floral fragrance, known for its blend of ylang-ylang, rose, and jasmine. It embodies femininity and sophistication.").price(89.99).originalPrice(105.53).image("https://cdn.dummyjson.com/product-images/fragrances/dior-j'adore/1.webp").rating(3.8).reviewCount(98).badge(null).category(fragrances).build(),
            Product.builder().name("Dolce Shine Eau de").description("Dolce Shine by Dolce & Gabbana is a vibrant and fruity fragrance, featuring notes of mango, jasmine, and blonde woods. It's a joyful and youthful scent.").price(69.99).originalPrice(70.42).image("https://cdn.dummyjson.com/product-images/fragrances/dolce-shine-eau-de/1.webp").rating(3.96).reviewCount(4).badge(null).category(fragrances).build(),
            Product.builder().name("Gucci Bloom Eau de").description("Gucci Bloom by Gucci is a floral and captivating fragrance, with notes of tuberose, jasmine, and Rangoon creeper. It's a modern and romantic scent.").price(79.99).originalPrice(93.5).image("https://cdn.dummyjson.com/product-images/fragrances/gucci-bloom-eau-de/1.webp").rating(2.74).reviewCount(91).badge(null).category(fragrances).build(),

            // ----- Furniture (5 products) -----
            Product.builder().name("Annibale Colombo Bed").description("The Annibale Colombo Bed is a luxurious and elegant bed frame, crafted with high-quality materials for a comfortable and stylish bedroom.").price(1899.99).originalPrice(2062.75).image("https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-bed/1.webp").rating(4.77).reviewCount(88).badge("Best Seller").category(furniture).build(),
            Product.builder().name("Annibale Colombo Sofa").description("The Annibale Colombo Sofa is a sophisticated and comfortable seating option, featuring exquisite design and premium upholstery for your living room.").price(2499.99).originalPrice(2919.99).image("https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/1.webp").rating(3.92).reviewCount(60).badge(null).category(furniture).build(),
            Product.builder().name("Bedside Table African Cherry").description("The Bedside Table in African Cherry is a stylish and functional addition to your bedroom, providing convenient storage space and a touch of elegance.").price(299.99).originalPrice(370.7).image("https://cdn.dummyjson.com/product-images/furniture/bedside-table-african-cherry/1.webp").rating(2.87).reviewCount(64).badge(null).category(furniture).build(),
            Product.builder().name("Knoll Saarinen Executive Chair").description("The Knoll Saarinen Executive Conference Chair is a modern and ergonomic chair, perfect for your office or conference room with its timeless design.").price(499.99).originalPrice(510.04).image("https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/1.webp").rating(4.88).reviewCount(26).badge("Top Rated").category(furniture).build(),
            Product.builder().name("Wooden Bathroom Sink With Mirror").description("The Wooden Bathroom Sink with Mirror is a unique and stylish addition to your bathroom, featuring a wooden sink countertop and a matching mirror.").price(799.99).originalPrice(877.1).image("https://cdn.dummyjson.com/product-images/furniture/wooden-bathroom-sink-with-mirror/1.webp").rating(3.59).reviewCount(7).badge(null).category(furniture).build(),

            // ----- Groceries (10 products) -----
            Product.builder().name("Apple").description("Fresh and crisp apples, perfect for snacking or incorporating into various recipes.").price(1.99).originalPrice(2.27).image("https://cdn.dummyjson.com/product-images/groceries/apple/1.webp").rating(4.19).reviewCount(8).badge(null).category(groceries).build(),
            Product.builder().name("Beef Steak").description("High-quality beef steak, great for grilling or cooking to your preferred level of doneness.").price(12.99).originalPrice(14.37).image("https://cdn.dummyjson.com/product-images/groceries/beef-steak/1.webp").rating(4.47).reviewCount(86).badge(null).category(groceries).build(),
            Product.builder().name("Cat Food").description("Nutritious cat food formulated to meet the dietary needs of your feline friend.").price(8.99).originalPrice(9.93).image("https://cdn.dummyjson.com/product-images/groceries/cat-food/1.webp").rating(3.13).reviewCount(46).badge(null).category(groceries).build(),
            Product.builder().name("Cooking Oil").description("Versatile cooking oil suitable for frying, sautéing, and various culinary applications.").price(4.99).originalPrice(5.50).image("https://cdn.dummyjson.com/product-images/groceries/cooking-oil/1.webp").rating(4.8).reviewCount(10).badge("Best Seller").category(groceries).build(),
            Product.builder().name("Dog Food").description("Specially formulated dog food designed to provide essential nutrients for your canine companion.").price(10.99).originalPrice(12.24).image("https://cdn.dummyjson.com/product-images/groceries/dog-food/1.webp").rating(4.55).reviewCount(71).badge(null).category(groceries).build(),
            Product.builder().name("Eggs").description("Fresh eggs, a versatile ingredient for baking, cooking, or breakfast.").price(2.99).originalPrice(3.36).image("https://cdn.dummyjson.com/product-images/groceries/eggs/1.webp").rating(2.53).reviewCount(9).badge(null).category(groceries).build(),
            Product.builder().name("Fish Steak").description("Quality fish steak, suitable for grilling, baking, or pan-searing.").price(14.99).originalPrice(15.65).image("https://cdn.dummyjson.com/product-images/groceries/fish-steak/1.webp").rating(3.78).reviewCount(74).badge(null).category(groceries).build(),
            Product.builder().name("Honey Jar").description("Pure and natural honey in a convenient jar, perfect for sweetening beverages or drizzling over food.").price(6.99).originalPrice(8.17).image("https://cdn.dummyjson.com/product-images/groceries/honey-jar/1.webp").rating(3.97).reviewCount(34).badge(null).category(groceries).build(),
            Product.builder().name("Ice Cream").description("Creamy and delicious ice cream, available in various flavors for a delightful treat.").price(5.49).originalPrice(6.01).image("https://cdn.dummyjson.com/product-images/groceries/ice-cream/1.webp").rating(3.39).reviewCount(27).badge(null).category(groceries).build(),
            Product.builder().name("Kiwi").description("Nutrient-rich kiwi, perfect for snacking or adding a tropical twist to your dishes.").price(2.49).originalPrice(2.94).image("https://cdn.dummyjson.com/product-images/groceries/kiwi/1.webp").rating(4.93).reviewCount(99).badge("Top Rated").category(groceries).build()
        );
        productRepository.saveAll(products);

        // ===== Demo Users =====
        if (!userRepository.existsByEmail("demo@salessavvy.com")) {
            userRepository.save(User.builder()
                    .name("Demo User")
                    .email("demo@salessavvy.com")
                    .password(passwordEncoder.encode("demo123"))
                    .role(User.Role.CUSTOMER)
                    .build());
        }
        if (!userRepository.existsByEmail("admin@salessavvy.com")) {
            userRepository.save(User.builder()
                    .name("Admin")
                    .email("admin@salessavvy.com")
                    .password(passwordEncoder.encode("admin123"))
                    .role(User.Role.ADMIN)
                    .build());
        }

        log.info("Database seeded: {} categories, {} products (from DummyJSON), 2 demo users", 4, products.size());
    }
}
