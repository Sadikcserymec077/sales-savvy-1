package com.salessavvy.service;

import com.salessavvy.exception.ResourceNotFoundException;
import com.salessavvy.model.Product;
import com.salessavvy.model.Category;
import com.salessavvy.repository.ProductRepository;
import com.salessavvy.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Product service — business logic for product CRUD operations.
 */
@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    /**
     * Get all products.
     */
    public List<Product> getProducts() {
        return productRepository.findAll();
    }

    /**
     * Get all products with optional filters.
     */
    public List<Product> getFilteredProducts(String category, String search, Double minPrice, Double maxPrice) {
        return productRepository.findAll().stream()
                .filter(p -> category == null || category.isBlank() || (p.getCategory() != null && p.getCategory().getName().equalsIgnoreCase(category)))
                .filter(p -> search == null || search.isBlank() || (p.getName() != null && p.getName().toLowerCase().contains(search.toLowerCase())))
                .filter(p -> minPrice == null || p.getPrice() >= minPrice)
                .filter(p -> maxPrice == null || p.getPrice() <= maxPrice)
                .toList();
    }

    /**
     * Get a product by ID.
     */
    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
    }

    /**
     * Get products by category name.
     */
    public List<Product> getProductsByCategory(String categoryName) {
        return productRepository.findByCategoryName(categoryName);
    }

    /**
     * Search products by name.
     */
    public List<Product> searchProducts(String query) {
        return productRepository.findByNameContainingIgnoreCase(query);
    }

    /**
     * Add a new product (Admin).
     */
    public Product addProduct(Product product) {
        return productRepository.save(product);
    }

    /**
     * Update an existing product (Admin).
     */
    public Product updateProduct(Long id, Product productDetails) {
        Product product = getProductById(id);
        product.setName(productDetails.getName());
        product.setDescription(productDetails.getDescription());
        product.setPrice(productDetails.getPrice());
        product.setOriginalPrice(productDetails.getOriginalPrice());
        product.setImage(productDetails.getImage());
        product.setRating(productDetails.getRating());
        product.setReviewCount(productDetails.getReviewCount());
        product.setBadge(productDetails.getBadge());
        if (productDetails.getCategory() != null) {
            product.setCategory(productDetails.getCategory());
        }
        return productRepository.save(product);
    }

    /**
     * Delete a product by ID (Admin).
     */
    public void deleteProduct(Long id) {
        Product product = getProductById(id);
        productRepository.delete(product);
    }
}
