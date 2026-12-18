
package com.smartshop.backend.service;

import com.smartshop.backend.model.Product;
import com.smartshop.backend.repository.ProductRepository;
import com.smartshop.backend.repository.WishlistRepository;
import com.smartshop.backend.repository.CartItemRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private WishlistRepository wishlistRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    // Search and category filtering together
    public List<Product> filterProducts(String search, String category) {

        boolean hasSearch = search != null && !search.isBlank();
        boolean hasCategory = category != null && !category.isBlank();

        if (hasSearch && hasCategory) {
            return productRepository
                    .findByNameContainingIgnoreCaseAndCategoryIgnoreCase(
                            search.trim(),
                            category.trim()
                    );
        }

        if (hasSearch) {
            return productRepository
                    .findByNameContainingIgnoreCase(search.trim());
        }

        if (hasCategory) {
            return productRepository
                    .findByCategoryIgnoreCase(category.trim());
        }

        return productRepository.findAll();
    }

    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));
    }

    public List<Product> getByCategory(String category) {
        return productRepository.findByCategoryIgnoreCase(category);
    }

    public List<Product> searchProducts(String name) {
        return productRepository.findByNameContainingIgnoreCase(name);
    }

    public List<Product> getFeaturedProducts() {
        return productRepository.findByFeatured(true);
    }

    public Product saveProduct(Product product) {
        return productRepository.save(product);
    }

    @Transactional
    public void deleteProduct(Long id) {

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        wishlistRepository.deleteByProduct(product);

        cartItemRepository.deleteByProduct(product);

        productRepository.delete(product);
    }
}
