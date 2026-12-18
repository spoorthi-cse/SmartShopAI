
package com.smartshop.backend.repository;

import com.smartshop.backend.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByCategory(String category);

    List<Product> findByCategoryIgnoreCase(String category);

    List<Product> findByFeatured(Boolean featured);

    List<Product> findByNameContainingIgnoreCase(String name);

    List<Product> findByNameContainingIgnoreCaseAndCategoryIgnoreCase(
            String name,
            String category
    );
}
