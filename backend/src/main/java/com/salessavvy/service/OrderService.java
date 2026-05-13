package com.salessavvy.service;

import com.salessavvy.dto.OrderRequest;
import com.salessavvy.exception.ResourceNotFoundException;
import com.salessavvy.model.*;
import com.salessavvy.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Order service — handles order placement and retrieval.
 */
@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final UserRepository userRepository;

    /**
     * Place an order from the user's current cart.
     */
    @Transactional
    public Order placeOrder(String email, OrderRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Cart cart = cartRepository.findByUser(user)
                .orElseThrow(() -> new IllegalArgumentException("Cart is empty"));

        if (cart.getItems().isEmpty()) {
            throw new IllegalArgumentException("Cannot place order with empty cart");
        }

        // Calculate total
        double total = cart.getItems().stream()
                .mapToDouble(item -> item.getProduct().getPrice() * item.getQuantity())
                .sum();

        // Build order
        Order order = Order.builder()
                .user(user)
                .total(total)
                .status(Order.Status.CONFIRMED)
                .shippingName(request.getName())
                .shippingEmail(request.getEmail())
                .shippingPhone(request.getPhone())
                .shippingAddress(request.getAddress())
                .shippingCity(request.getCity())
                .shippingState(request.getState())
                .shippingPincode(request.getPincode())
                .build();

        // Convert cart items to order items
        for (CartItem cartItem : cart.getItems()) {
            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .product(cartItem.getProduct())
                    .quantity(cartItem.getQuantity())
                    .price(cartItem.getProduct().getPrice())
                    .build();
            order.getItems().add(orderItem);
        }

        Order savedOrder = orderRepository.save(order);

        // Clear the cart after placing order
        cart.clearItems();
        cartRepository.save(cart);

        return savedOrder;
    }

    /**
     * Get all orders for a user.
     */
    public List<Order> getOrdersByUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
    }

    /**
     * Get a specific order by ID (validates ownership).
     */
    public Order getOrderById(String email, Long orderId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        if (!order.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Access denied");
        }

        return order;
    }
}
