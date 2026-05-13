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
 * Seeds the database with initial categories, products, and a demo user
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

        log.info("Seeding database with initial data...");

        // ===== Categories =====
        Category electronics = categoryRepository.save(Category.builder().name("Electronics").description("Gadgets and tech products").build());
        Category fashion = categoryRepository.save(Category.builder().name("Fashion").description("Clothing and accessories").build());
        Category home = categoryRepository.save(Category.builder().name("Home").description("Home and living essentials").build());
        Category food = categoryRepository.save(Category.builder().name("Food").description("Gourmet food and beverages").build());

        // ===== Products =====
        List<Product> products = List.of(
            Product.builder().name("Premium Wireless Headphones").description("Immersive noise-canceling headphones with 40-hour battery life, premium drivers, and ultra-comfortable fit.").price(4999).originalPrice(7999).image("https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400").rating(4.7).reviewCount(2341).badge("Best Seller").category(electronics).build(),
            Product.builder().name("Smart Fitness Watch").description("Track your health with heart rate monitoring, GPS, sleep tracking, and 7-day battery life.").price(3499).originalPrice(5999).image("https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400").rating(4.5).reviewCount(1856).badge("New").category(electronics).build(),
            Product.builder().name("Leather Laptop Backpack").description("Premium genuine leather backpack with padded laptop compartment, anti-theft design, and water resistance.").price(2799).originalPrice(4499).image("https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400").rating(4.8).reviewCount(945).badge("Premium").category(fashion).build(),
            Product.builder().name("Minimalist Desk Lamp").description("Elegant LED desk lamp with adjustable brightness, color temperature control, and wireless charging base.").price(1899).originalPrice(2999).image("https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400").rating(4.3).reviewCount(678).badge(null).category(home).build(),
            Product.builder().name("Running Sneakers Pro").description("Ultra-lightweight running shoes with responsive cushioning, breathable mesh, and durable rubber sole.").price(3999).originalPrice(6499).image("https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400").rating(4.6).reviewCount(3102).badge("Trending").category(fashion).build(),
            Product.builder().name("Portable Bluetooth Speaker").description("360° surround sound with deep bass, 20-hour battery, IP67 water resistance, and built-in microphone.").price(2499).originalPrice(3999).image("https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400").rating(4.4).reviewCount(1567).badge(null).category(electronics).build(),
            Product.builder().name("Organic Coffee Beans").description("Single-origin Arabica beans from Colombian highlands. Medium roast with rich chocolate and nutty notes.").price(899).originalPrice(1299).image("https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400").rating(4.9).reviewCount(4231).badge("Top Rated").category(food).build(),
            Product.builder().name("Mechanical Keyboard RGB").description("Full-size mechanical keyboard with Cherry MX switches, per-key RGB lighting, and aluminum frame.").price(5499).originalPrice(8999).image("https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400").rating(4.7).reviewCount(2890).badge("Best Seller").category(electronics).build(),
            Product.builder().name("Indoor Plant Set").description("Collection of 3 air-purifying indoor plants with decorative ceramic pots. Low maintenance and beautiful.").price(1299).originalPrice(1999).image("https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=400").rating(4.5).reviewCount(1234).badge(null).category(home).build(),
            Product.builder().name("Designer Sunglasses").description("UV400 polarized lenses with titanium frame. Includes premium case and cleaning cloth.").price(2199).originalPrice(3499).image("https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400").rating(4.4).reviewCount(876).badge(null).category(fashion).build(),
            Product.builder().name("Smart Home Hub").description("Control all your smart devices from one place. Compatible with Alexa, Google Home, and HomeKit.").price(4499).originalPrice(7499).image("https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400").rating(4.6).reviewCount(2109).badge(null).category(electronics).build(),
            Product.builder().name("Bamboo Water Bottle").description("Eco-friendly insulated water bottle. Keeps drinks cold for 24 hours or hot for 12 hours. BPA-free.").price(799).originalPrice(1299).image("https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400").rating(4.3).reviewCount(1567).badge("Eco Pick").category(home).build()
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

        log.info("Database seeded: {} categories, {} products, 2 demo users", 4, products.size());
    }
}
