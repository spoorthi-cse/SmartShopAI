
package com.smartshop.backend.service;

import com.smartshop.backend.model.*;
import com.smartshop.backend.repository.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public WishlistService(
            WishlistRepository wishlistRepository,
            ProductRepository productRepository,
            UserRepository userRepository) {

        this.wishlistRepository = wishlistRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public List<Wishlist> getWishlist(String email) {
        User user = getUser(email);
        return wishlistRepository.findByUser(user);
    }

    @Transactional
    public Wishlist addToWishlist(String email, Long productId) {

        User user = getUser(email);

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        return wishlistRepository.findByUserAndProduct(user, product)
                .orElseGet(() -> {
                    Wishlist wishlist = new Wishlist();
                    wishlist.setUser(user);
                    wishlist.setProduct(product);
                    return wishlistRepository.save(wishlist);
                });
    }

    @Transactional
    public void removeFromWishlist(String email, Long wishlistId) {

        User user = getUser(email);

        Wishlist wishlist = wishlistRepository
                .findByIdAndUser(wishlistId, user)
                .orElseThrow(() -> new RuntimeException("Wishlist item not found"));

        wishlistRepository.delete(wishlist);
    }
}
