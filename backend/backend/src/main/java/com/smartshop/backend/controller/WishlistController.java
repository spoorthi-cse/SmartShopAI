
package com.smartshop.backend.controller;

import com.smartshop.backend.model.Wishlist;
import com.smartshop.backend.service.WishlistService;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/wishlist")
@CrossOrigin(origins = "*")
public class WishlistController {

    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    @GetMapping
    public List<Wishlist> getWishlist(
            @AuthenticationPrincipal UserDetails userDetails) {

        return wishlistService.getWishlist(userDetails.getUsername());
    }

    @PostMapping
    public Wishlist addToWishlist(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody Map<String, Long> request) {

        Long productId = request.get("productId");

        if (productId == null || productId < 1) {
            throw new IllegalArgumentException("Invalid product ID");
        }

        return wishlistService.addToWishlist(
                userDetails.getUsername(), productId);
    }

    @DeleteMapping("/{id}")
    public void removeFromWishlist(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {

        wishlistService.removeFromWishlist(
                userDetails.getUsername(), id);
    }
}
