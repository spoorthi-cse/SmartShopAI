
package com.smartshop.backend.controller;

import com.smartshop.backend.model.CartItem;
import com.smartshop.backend.service.CartService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "*")
public class CartController {

    @Autowired
    private CartService cartService;

    // Get logged-in user's cart
    @GetMapping
    public List<CartItem> getCart(
            @AuthenticationPrincipal UserDetails userDetails) {

        if (userDetails == null) {
            throw new RuntimeException("User not logged in");
        }

        return cartService.getCart(userDetails.getUsername());
    }

    // Add product to cart
    @PostMapping
    public CartItem addToCart(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody Map<String, Long> request) {

        if (userDetails == null) {
            throw new RuntimeException("User not logged in");
        }

        Long productId = request.get("productId");
        Long quantityValue = request.get("quantity");

        if (productId == null || quantityValue == null ||
                quantityValue < 1 ||
                quantityValue > Integer.MAX_VALUE) {
            throw new RuntimeException("Invalid product ID or quantity");
        }

        return cartService.addToCart(
                userDetails.getUsername(),
                productId,
                quantityValue.intValue()
        );
    }

    // Update quantity
    @PutMapping("/{id}")
    public CartItem updateQuantity(
            @PathVariable Long id,
            @RequestBody Map<String, Integer> request,
            @AuthenticationPrincipal UserDetails userDetails) {

        if (userDetails == null) {
            throw new RuntimeException("User not logged in");
        }

        Integer quantity = request.get("quantity");

        return cartService.updateQuantity(
                id,
                quantity,
                userDetails.getUsername()
        );
    }

    // Remove cart item
    @DeleteMapping("/{id}")
    public void removeItem(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {

        if (userDetails == null) {
            throw new RuntimeException("User not logged in");
        }

        cartService.removeFromCart(
                id,
                userDetails.getUsername()
        );
    }
}
