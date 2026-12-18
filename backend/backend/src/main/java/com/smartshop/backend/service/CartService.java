
package com.smartshop.backend.service;

import com.smartshop.backend.model.*;
import com.smartshop.backend.repository.*;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CartService {

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    // Find logged-in user
    private User getUser(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    // Get cart items
    public List<CartItem> getCart(String email) {

        User user = getUser(email);

        return cartItemRepository.findByUser(user);
    }

    // Add product to cart
    public CartItem addToCart(
            String email,
            Long productId,
            Integer quantity) {

        if (quantity == null || quantity < 1) {
            throw new RuntimeException("Invalid quantity");
        }

        User user = getUser(email);

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        // Check whether product already exists in user's cart
        CartItem item = cartItemRepository
                .findByUserAndProduct(user, product)
                .orElse(null);

        int newQuantity = quantity;

        if (item != null) {
            newQuantity = item.getQuantity() + quantity;
        } else {
            item = new CartItem();
            item.setUser(user);
            item.setProduct(product);
        }

        // Check stock only when stock is specified
        if (product.getStock() != null &&
                product.getStock() < newQuantity) {
            throw new RuntimeException("Insufficient product stock");
        }

        item.setQuantity(newQuantity);

        return cartItemRepository.save(item);
    }

    // Update cart quantity
    public CartItem updateQuantity(
            Long cartItemId,
            Integer quantity,
            String email) {

        if (quantity == null || quantity < 1) {
            throw new RuntimeException("Invalid quantity");
        }

        User user = getUser(email);

        CartItem item = cartItemRepository
                .findByIdAndUser(cartItemId, user)
                .orElseThrow(() ->
                        new RuntimeException("Cart item not found"));

        Product product = item.getProduct();

        if (product.getStock() != null &&
                product.getStock() < quantity) {
            throw new RuntimeException("Insufficient product stock");
        }

        item.setQuantity(quantity);

        return cartItemRepository.save(item);
    }

    // Remove item from cart
    public void removeFromCart(Long cartItemId, String email) {

        User user = getUser(email);

        CartItem item = cartItemRepository
                .findByIdAndUser(cartItemId, user)
                .orElseThrow(() ->
                        new RuntimeException("Cart item not found"));

        cartItemRepository.delete(item);
    }

    // Clear cart
    public void clearCart(String email) {

        User user = getUser(email);

        cartItemRepository.deleteByUser(user);
    }
}
