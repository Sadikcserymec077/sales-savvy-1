package com.salessavvy.service;

import com.salessavvy.dto.CartItemRequest;
import com.salessavvy.exception.ResourceNotFoundException;
import com.salessavvy.model.*;
import com.salessavvy.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Cart service — manages shopping cart operations.
 */
@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    /**
     * Get or create a cart for a user.
     */
    public Cart getCartByUserEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return cartRepository.findByUser(user)
                .orElseGet(() -> {
                    Cart cart = Cart.builder().user(user).build();
                    return cartRepository.save(cart);
                });
    }

    /**
     * Add an item to the cart (or increase quantity if already present).
     */
    @Transactional
    public Cart addItemToCart(String email, CartItemRequest request) {
        Cart cart = getCartByUserEmail(email);
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + request.getProductId()));

        // Check if product already in cart
        for (CartItem item : cart.getItems()) {
            if (item.getProduct().getId().equals(product.getId())) {
                item.setQuantity(item.getQuantity() + request.getQuantity());
                cartRepository.save(cart);
                return cart;
            }
        }

        // Add new item
        CartItem newItem = CartItem.builder()
                .cart(cart)
                .product(product)
                .quantity(request.getQuantity())
                .build();
        cart.addItem(newItem);
        cartRepository.save(cart);
        return cart;
    }

    /**
     * Update the quantity of a cart item.
     */
    @Transactional
    public Cart updateCartItem(String email, Long itemId, int quantity) {
        Cart cart = getCartByUserEmail(email);

        CartItem item = cart.getItems().stream()
                .filter(ci -> ci.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));

        if (quantity <= 0) {
            cart.removeItem(item);
            cartItemRepository.delete(item);
        } else {
            item.setQuantity(quantity);
        }

        return cartRepository.save(cart);
    }

    /**
     * Remove an item from the cart.
     */
    @Transactional
    public Cart removeCartItem(String email, Long itemId) {
        Cart cart = getCartByUserEmail(email);

        CartItem item = cart.getItems().stream()
                .filter(ci -> ci.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));

        cart.removeItem(item);
        cartItemRepository.delete(item);

        return cartRepository.save(cart);
    }

    /**
     * Clear all items from the cart.
     */
    @Transactional
    public void clearCart(String email) {
        Cart cart = getCartByUserEmail(email);
        cart.clearItems();
        cartRepository.save(cart);
    }
}
