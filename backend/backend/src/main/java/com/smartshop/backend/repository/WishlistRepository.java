
package com.smartshop.backend.repository;

import com.smartshop.backend.model.Wishlist;
import com.smartshop.backend.model.User;
import com.smartshop.backend.model.Product;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WishlistRepository extends JpaRepository<Wishlist, Long> {

    List<Wishlist> findByUser(User user);

    Optional<Wishlist> findByUserAndProduct(User user, Product product);

    Optional<Wishlist> findByIdAndUser(Long id, User user);

    void deleteByUserAndProduct(User user, Product product);

    // Delete all wishlist entries for a particular product
    void deleteByProduct(Product product);
}
