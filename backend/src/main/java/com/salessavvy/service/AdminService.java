package com.salessavvy.service;

import com.salessavvy.model.Order;
import com.salessavvy.model.OrderItem;
import com.salessavvy.repository.OrderRepository;
import com.salessavvy.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final OrderRepository orderRepository;

    public Map<String, Object> getAdminStats() {
        Map<String, Object> stats = new HashMap<>();
        
        long totalUsers = userRepository.count();
        long totalOrders = orderRepository.count();
        
        List<Order> allOrders = orderRepository.findAll();
        double totalRevenue = allOrders.stream().mapToDouble(Order::getTotal).sum();
        
        Map<String, Double> revenueByCategory = new HashMap<>();
        for (Order order : allOrders) {
            for (OrderItem item : order.getItems()) {
                String category = "Uncategorized";
                if (item.getProduct() != null && item.getProduct().getCategory() != null) {
                    category = item.getProduct().getCategory().getName();
                }
                double itemRevenue = item.getPrice() * item.getQuantity();
                revenueByCategory.put(category, revenueByCategory.getOrDefault(category, 0.0) + itemRevenue);
            }
        }
        
        // Convert to list of objects for frontend recharts
        List<Map<String, Object>> categoryData = revenueByCategory.entrySet().stream()
            .map(e -> {
                Map<String, Object> map = new HashMap<>();
                map.put("name", e.getKey());
                map.put("value", e.getValue());
                return map;
            })
            .toList();

        stats.put("totalUsers", totalUsers);
        stats.put("totalOrders", totalOrders);
        stats.put("totalRevenue", totalRevenue);
        stats.put("revenueByCategory", categoryData);

        return stats;
    }
}
