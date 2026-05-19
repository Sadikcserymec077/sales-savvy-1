package com.salessavvy.config;

import com.salessavvy.model.*;
import com.salessavvy.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.ArrayList;
import java.io.File;
import com.fasterxml.jackson.databind.ObjectMapper;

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

        log.info("Seeding database with real-world product data...");

        try {
            ObjectMapper mapper = new ObjectMapper();
            File jsonFile = new File("../product_data.json");
            Map<String, Object> data = mapper.readValue(jsonFile, Map.class);
            
            Map<String, String> categoryData = (Map<String, String>) data.get("categories");
            List<List<Object>> productData = (List<List<Object>>) data.get("products");
            
            Map<String, Category> categoryMap = new HashMap<>();
            for (Map.Entry<String, String> entry : categoryData.entrySet()) {
                Category cat = categoryRepository.save(Category.builder()
                        .name(entry.getKey())
                        .description(entry.getValue())
                        .build());
                categoryMap.put(entry.getKey(), cat);
            }
            
            List<Product> products = new ArrayList<>();
            for (List<Object> p : productData) {
                String name = (String) p.get(0);
                String desc = (String) p.get(1);
                double price = ((Number) p.get(2)).doubleValue();
                double orig = ((Number) p.get(3)).doubleValue();
                double rating = ((Number) p.get(4)).doubleValue();
                int reviews = ((Number) p.get(5)).intValue();
                String badge = (String) p.get(6);
                String catName = (String) p.get(7);
                String image = (String) p.get(8);
            
                products.add(Product.builder()
                        .name(name)
                        .description(desc)
                        .price(price)
                        .originalPrice(orig)
                        .rating(rating)
                        .reviewCount(reviews)
                        .badge(badge)
                        .category(categoryMap.get(catName))
                        .image(image)
                        .build());
            }
            productRepository.saveAll(products);
            log.info("Successfully seeded {} categories and {} products.", categoryMap.size(), products.size());
        } catch (Exception e) {
            log.error("Failed to seed database from JSON", e);
        }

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

        log.info("Demo users created.");
    }
}
