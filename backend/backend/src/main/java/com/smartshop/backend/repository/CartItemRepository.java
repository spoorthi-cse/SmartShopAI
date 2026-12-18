
package com.smartshop.backend.repository;

import com.smartshop.backend.model.CartItem;
import com.smartshop.backend.model.Product;
import com.smartshop.backend.model.User;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {

    List<CartItem> findByUser(User user);

    Optional<CartItem> findByUserAndProduct(User user, Product product);

    Optional<CartItem> findByIdAndUser(Long id, User user);

    void deleteByUser(User user);

    // Delete cart entries containing a particular product
    void deleteByProduct(Product product);
}
