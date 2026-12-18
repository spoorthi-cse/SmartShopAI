
package com.smartshop.backend.service;

import com.smartshop.backend.model.*;
import com.smartshop.backend.repository.*;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepo;

    @Autowired
    private UserRepository userRepo;

    @Autowired
    private CartItemRepository cartRepo;

    // Place a new order
    @Transactional
    public Order placeOrder(String email, String address) {

        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<CartItem> cartItems = cartRepo.findByUser(user);

        if (cartItems.isEmpty()) {
            throw new RuntimeException("Cart is empty!");
        }

        Order order = new Order();
        order.setUser(user);
        order.setDeliveryAddress(address);

        double total = 0.0;

        for (CartItem c : cartItems) {

            if (c.getProduct() == null) {
                continue;
            }

            OrderItem item = new OrderItem();

            item.setOrder(order);
            item.setProduct(c.getProduct());
            item.setQuantity(c.getQuantity());

            double productPrice =
                    c.getProduct().getPrice().doubleValue();

            item.setPrice(productPrice);

            total += productPrice * c.getQuantity();

            order.getOrderItems().add(item);
        }

        if (order.getOrderItems().isEmpty()) {
            throw new RuntimeException("Invalid cart items!");
        }

        order.setTotalAmount(total);

        Order savedOrder = orderRepo.save(order);

        cartRepo.deleteAll(cartItems);

        return savedOrder;
    }

    // Get logged-in user's orders
    public List<Order> getUserOrders(String email) {

        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return orderRepo.findByUserOrderByCreatedAtDesc(user);
    }

    // CUSTOMER: Cancel own order
    @Transactional
    public Order cancelOrder(String email, Long id) {

        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Order order = orderRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        // Verify order ownership using user ID
        if (order.getUser() == null ||
                !Objects.equals(
                        order.getUser().getId(),
                        user.getId()
                )) {

            throw new RuntimeException(
                    "You are not allowed to cancel this order"
            );
        }

        // Allow cancellation only for PENDING or CONFIRMED
        if (order.getStatus() != Order.OrderStatus.PENDING &&
                order.getStatus() != Order.OrderStatus.CONFIRMED) {

            throw new RuntimeException(
                    "Order cannot be cancelled because its status is "
                            + order.getStatus()
            );
        }

        order.setStatus(Order.OrderStatus.CANCELLED);

        return orderRepo.save(order);
    }

    // Admin: Get all orders
    public List<Order> getAllOrders() {

        return orderRepo.findAllByOrderByCreatedAtDesc();
    }

    // Admin: Update order status
    @Transactional
    public Order updateStatus(Long id, String status) {

        System.out.println("Received order status: [" + status + "]");

        Order order = orderRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        if (status == null || status.isBlank()) {
            throw new RuntimeException("Status cannot be empty");
        }

        try {

            Order.OrderStatus newStatus =
                    Order.OrderStatus.valueOf(status.trim().toUpperCase());

            order.setStatus(newStatus);

            return orderRepo.save(order);

        } catch (IllegalArgumentException e) {

            throw new RuntimeException(
                    "Invalid status received: [" + status + "]. " +
                    "Allowed values: PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED"
            );
        }
    }
}
