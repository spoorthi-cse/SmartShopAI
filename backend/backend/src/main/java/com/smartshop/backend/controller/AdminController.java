
package com.smartshop.backend.controller;

import com.smartshop.backend.repository.ProductRepository;
import com.smartshop.backend.repository.OrderRepository;
import com.smartshop.backend.repository.UserRepository;

import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    public AdminController(
            ProductRepository productRepository,
            OrderRepository orderRepository,
            UserRepository userRepository) {

        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/dashboard")
    public Map<String, Object> getDashboard() {

        double totalSales = orderRepository.findAll()
                .stream()
                .filter(order -> order.getStatus()
                        != com.smartshop.backend.model.Order.OrderStatus.CANCELLED)
                .mapToDouble(order -> order.getTotalAmount() == null
                        ? 0.0 : order.getTotalAmount())
                .sum();

        return Map.of(
                "totalProducts", productRepository.count(),
                "totalUsers", userRepository.count(),
                "totalOrders", orderRepository.count(),
                "totalSales", totalSales
        );
    }
}
