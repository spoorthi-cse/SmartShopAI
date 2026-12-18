
package com.smartshop.backend.controller;

import com.smartshop.backend.dto.OrderRequest;
import com.smartshop.backend.model.Order;
import com.smartshop.backend.service.OrderService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*")
public class OrderController {

    @Autowired
    private OrderService orderService;

    // CUSTOMER: Place order
    @PostMapping("/place")
    public Order placeOrder(
            @AuthenticationPrincipal(expression = "username") String email,
            @RequestBody OrderRequest request) {

        return orderService.placeOrder(email, request.getAddress());
    }

    // CUSTOMER: View own orders
    @GetMapping("/my")
    public List<Order> myOrders(
            @AuthenticationPrincipal(expression = "username") String email) {

        return orderService.getUserOrders(email);
    }

    // CUSTOMER: Cancel own order
    @PutMapping("/{id}/cancel")
    public Order cancelOrder(
            @PathVariable Long id,
            @AuthenticationPrincipal(expression = "username") String email) {

        return orderService.cancelOrder(email, id);
    }

    // ADMIN: View all orders
    @GetMapping("/all")
    public List<Order> allOrders() {
        return orderService.getAllOrders();
    }

    // ADMIN: Update order status
    @PutMapping("/{id}/status")
    public Order updateStatus(
            @PathVariable Long id,
            @RequestBody OrderRequest request) {

        return orderService.updateStatus(id, request.getStatus());
    }
}
