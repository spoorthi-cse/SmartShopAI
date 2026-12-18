
package com.smartshop.backend.service;

import com.smartshop.backend.model.Product;
import com.smartshop.backend.repository.ProductRepository;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class AiShoppingService {

    private final ChatClient chatClient;
    private final ProductRepository productRepository;

    public AiShoppingService(
            ChatClient.Builder chatClientBuilder,
            ProductRepository productRepository) {

        this.chatClient = chatClientBuilder.build();
        this.productRepository = productRepository;
    }

    // ==========================================
    // MAIN METHOD
    // ==========================================

    public String getShoppingAdvice(String userMessage) {

        if (userMessage == null || userMessage.isBlank()) {
            return "Please enter a shopping question.";
        }

        List<Product> products = productRepository.findAll();

        if (products.isEmpty()) {
            return "Sorry! Our store currently has no products.";
        }

        String message = userMessage.toLowerCase(Locale.ROOT).trim();

        // 1. Greeting
        if (isGreeting(message)) {
            return "Hello! Welcome to SmartShopAI!\n\n"
                    + "I'm your AI shopping assistant. I can help you:\n"
                    + "• Find products\n"
                    + "• Compare products and prices\n"
                    + "• Discover budget-friendly products\n"
                    + "• Check product availability\n\n"
                    + "What are you looking for today?";
        }

        // 2. Product comparison
        if (message.contains("compare")
                || message.contains("comparison")
                || message.contains("difference between")) {

            return getComparisonResponse(message, products);
        }

        // 3. Cheapest products
        if (isCheapestRequest(message)) {

            int limit = isSingularProductRequest(message) ? 1 : 10;

            return getCheapestProducts(products, limit);
        }

        // 4. Most expensive products
        // Handles expensive, priciest, costliest and highest-priced.
        if (isExpensiveRequest(message)) {

            int limit = isSingularProductRequest(message) ? 1 : 10;

            return getMostExpensiveProducts(products, limit);
        }

        // 5. Budget-based product search
        BigDecimal budget = extractBudget(message);

        if (budget != null) {
            return getProductsWithinBudget(products, budget);
        }

        // 6. Product-specific search
        List<Product> matchingProducts =
                findMentionedProducts(message, products);

        if (!matchingProducts.isEmpty()) {
            return getProductDetails(matchingProducts);
        }

        // 7. General shopping questions using Gemini
        return getGeminiResponse(userMessage, products);
    }

    // ==========================================
    // INTENT DETECTION
    // ==========================================

    private boolean isGreeting(String message) {

        return message.matches(
                "^(hi|hello|hey|good morning|good afternoon|good evening)[!. ]*$"
        );
    }

    private boolean isCheapestRequest(String message) {

        return message.contains("cheapest")
                || message.contains("lowest price")
                || message.contains("lowest-priced")
                || message.contains("most affordable")
                || message.contains("least expensive")
                || message.contains("cheaper");
    }

    private boolean isExpensiveRequest(String message) {

        return message.contains("expensive")
                || message.contains("priciest")
                || message.contains("costliest")
                || message.contains("highest price")
                || message.contains("highest-priced")
                || message.contains("highest priced")
                || message.contains("most costly");
    }

    private boolean isSingularProductRequest(String message) {

        return containsWord(message, "product")
                || containsWord(message, "item");
    }

    private boolean containsWord(String message, String word) {

        return Pattern.compile(
                "\\b" + Pattern.quote(word) + "\\b",
                Pattern.CASE_INSENSITIVE
        ).matcher(message).find();
    }

    // ==========================================
    // STOCK CHECK
    // ==========================================

    private boolean isAvailable(Product product) {

        return product != null
                && product.getStock() != null
                && product.getStock() > 0
                && product.getPrice() != null;
    }

    // ==========================================
    // CHEAPEST PRODUCTS
    // ==========================================

    private String getCheapestProducts(
            List<Product> products,
            int limit) {

        List<Product> sorted = products.stream()
                .filter(this::isAvailable)
                .sorted(Comparator.comparing(Product::getPrice))
                .limit(limit)
                .toList();

        if (sorted.isEmpty()) {
            return "Sorry! No products are currently in stock.";
        }

        StringBuilder result = new StringBuilder();

        if (limit == 1) {
            result.append("Here is the cheapest product in our store:\n\n");
        } else {
            result.append("Here are the cheapest products in our store:\n\n");
        }

        for (int i = 0; i < sorted.size(); i++) {

            Product product = sorted.get(i);

            result.append("**")
                    .append(i + 1)
                    .append(". ")
                    .append(safe(product.getName()))
                    .append("**\n")
                    .append("Price: ₹")
                    .append(product.getPrice().toPlainString())
                    .append("\n")
                    .append("Category: ")
                    .append(safe(product.getCategory()))
                    .append("\n")
                    .append("Available stock: ")
                    .append(product.getStock())
                    .append("\n\n");
        }

        return result.toString().trim();
    }

    // ==========================================
    // MOST EXPENSIVE PRODUCTS
    // ==========================================

    private String getMostExpensiveProducts(
            List<Product> products,
            int limit) {

        List<Product> sorted = products.stream()
                .filter(this::isAvailable)
                .sorted(
                        Comparator.comparing(Product::getPrice).reversed()
                )
                .limit(limit)
                .toList();

        if (sorted.isEmpty()) {
            return "Sorry! No products are currently in stock.";
        }

        StringBuilder result = new StringBuilder();

        if (limit == 1) {
            result.append("Here is the most expensive product in our store:\n\n");
        } else {
            result.append("Here are the most expensive products in our store:\n\n");
        }

        for (int i = 0; i < sorted.size(); i++) {

            Product product = sorted.get(i);

            result.append("**")
                    .append(i + 1)
                    .append(". ")
                    .append(safe(product.getName()))
                    .append("**\n")
                    .append("Price: ₹")
                    .append(product.getPrice().toPlainString())
                    .append("\n")
                    .append("Category: ")
                    .append(safe(product.getCategory()))
                    .append("\n")
                    .append("Available stock: ")
                    .append(product.getStock())
                    .append("\n\n");
        }

        return result.toString().trim();
    }

    // ==========================================
    // EXTRACT BUDGET
    // ==========================================

    private BigDecimal extractBudget(String message) {

        String[] patterns = {

                "(?:under|below|less than|within|upto|up to|budget(?:\\s+of)?)"
                        + "\\s*(?:₹|rs\\.?\\s*)?([0-9][0-9,]*(?:\\.[0-9]+)?)"
                        + "\\s*(k|thousand)?\\b",

                "(?:₹|rs\\.?\\s*)"
                        + "([0-9][0-9,]*(?:\\.[0-9]+)?)"
                        + "\\s*(k|thousand)?\\b",

                "\\b([0-9]+(?:\\.[0-9]+)?)\\s*(k|thousand)\\b"
        };

        for (String regex : patterns) {

            Matcher matcher = Pattern.compile(
                    regex,
                    Pattern.CASE_INSENSITIVE
            ).matcher(message);

            if (matcher.find()) {

                try {

                    String number = matcher.group(1).replace(",", "");

                    BigDecimal amount = new BigDecimal(number);

                    String suffix = matcher.group(2);

                    if (suffix != null) {
                        amount = amount.multiply(
                                new BigDecimal("1000")
                        );
                    }

                    return amount;

                } catch (Exception ignored) {
                    return null;
                }
            }
        }

        return null;
    }

    // ==========================================
    // PRODUCTS WITHIN BUDGET
    // ==========================================

    private String getProductsWithinBudget(
            List<Product> products,
            BigDecimal budget) {

        List<Product> matching = products.stream()
                .filter(this::isAvailable)
                .filter(p -> p.getPrice().compareTo(budget) <= 0)
                .sorted(Comparator.comparing(Product::getPrice))
                .toList();

        if (matching.isEmpty()) {
            return "Sorry! We couldn't find any in-stock products under ₹"
                    + budget.toPlainString()
                    + ". Try increasing your budget.";
        }

        StringBuilder result = new StringBuilder();

        result.append("Here are the products available within ₹")
                .append(budget.toPlainString())
                .append(":\n\n");

        for (int i = 0; i < matching.size(); i++) {

            Product product = matching.get(i);

            result.append("**")
                    .append(i + 1)
                    .append(". ")
                    .append(safe(product.getName()))
                    .append("**\n")
                    .append("Price: ₹")
                    .append(product.getPrice().toPlainString())
                    .append("\n")
                    .append("Category: ")
                    .append(safe(product.getCategory()))
                    .append("\n")
                    .append("Available stock: ")
                    .append(product.getStock())
                    .append("\n\n");
        }

        result.append("Found ")
                .append(matching.size())
                .append(" matching products.");

        return result.toString();
    }

    // ==========================================
    // PRODUCT NAME MATCHING
    // ==========================================

    private List<Product> findMentionedProducts(
            String message,
            List<Product> products) {

        List<String> words = getMeaningfulWords(message);

        return products.stream()
                .filter(p -> p.getName() != null)
                .filter(product -> {

                    String productName =
                            product.getName().toLowerCase(Locale.ROOT);

                    return words.stream()
                            .anyMatch(word -> productName.contains(word));
                })
                .toList();
    }

    private List<String> getMeaningfulWords(String message) {

        String cleaned = message.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9 ]", " ");

        List<String> ignoredWords = Arrays.asList(
                "tell", "me", "about", "show", "find",
                "get", "give", "details", "detail",
                "product", "products", "price", "cost",
                "the", "a", "an", "is", "of", "what",
                "please", "want", "need", "looking",
                "for", "in", "our", "store", "available",
                "expensive", "cheapest", "cheaper",
                "priciest", "costliest", "highest",
                "lowest", "priced", "most", "least",
                "affordable", "under", "below", "within",
                "budget", "up", "to", "rs", "thousand"
        );

        return Arrays.stream(cleaned.split("\\s+"))
                .filter(word -> word.length() > 1)
                .filter(word -> !ignoredWords.contains(word))
                .distinct()
                .toList();
    }

    // ==========================================
    // PRODUCT DETAILS
    // ==========================================

    private String getProductDetails(List<Product> products) {

        StringBuilder result = new StringBuilder();

        result.append("Here are the matching products from our store:\n\n");

        for (Product product : products) {

            result.append("**")
                    .append(safe(product.getName()))
                    .append("**\n")
                    .append("Price: ₹")
                    .append(product.getPrice() == null
                            ? "Not available"
                            : product.getPrice().toPlainString())
                    .append("\n")
                    .append("Category: ")
                    .append(safe(product.getCategory()))
                    .append("\n")
                    .append("Stock: ")
                    .append(product.getStock() == null
                            ? "Not available"
                            : product.getStock())
                    .append("\n")
                    .append("Description: ")
                    .append(safe(product.getDescription()))
                    .append("\n\n");
        }

        return result.toString();
    }

    // ==========================================
    // PRODUCT COMPARISON
    // ==========================================

    private String getComparisonResponse(
            String message,
            List<Product> products) {

        String cleaned = message.toLowerCase(Locale.ROOT)
                .replaceFirst(
                        "^(please\\s+)?(can you\\s+)?compare\\s+",
                        ""
                )
                .replaceFirst(
                        "^what is the difference between\\s+",
                        ""
                )
                .replaceFirst(
                        "^difference between\\s+",
                        ""
                );

        String[] terms = cleaned.split(
                "\\s+(?:and|vs\\.?|versus|with)\\s+|,"
        );

        List<Product> matchedProducts = new ArrayList<>();
        List<String> unavailableTerms = new ArrayList<>();

        for (String term : terms) {

            List<String> words = getMeaningfulWords(term);

            if (words.isEmpty()) {
                continue;
            }

            List<Product> matches = products.stream()
                    .filter(p -> p.getName() != null)
                    .filter(p -> {

                        String name = p.getName()
                                .toLowerCase(Locale.ROOT);

                        return words.stream()
                                .anyMatch(name::contains);
                    })
                    .toList();

            if (matches.isEmpty()) {

                unavailableTerms.add(term.trim());

            } else {

                for (Product product : matches) {
                    if (!matchedProducts.contains(product)) {
                        matchedProducts.add(product);
                    }
                }
            }
        }

        if (matchedProducts.isEmpty()) {

            return "I couldn't find those products in our store.\n\n"
                    + "Please check the product names or ask me to "
                    + "show available products.";
        }

        StringBuilder result = new StringBuilder();

        result.append("**PRODUCT COMPARISON**\n\n");

        for (Product product : matchedProducts) {

            result.append("**")
                    .append(safe(product.getName()))
                    .append("**\n")
                    .append("Price: ₹")
                    .append(product.getPrice() == null
                            ? "Not available"
                            : product.getPrice().toPlainString())
                    .append("\n")
                    .append("Category: ")
                    .append(safe(product.getCategory()))
                    .append("\n")
                    .append("Stock: ")
                    .append(product.getStock() == null
                            ? "Not available"
                            : product.getStock())
                    .append("\n")
                    .append("Description: ")
                    .append(safe(product.getDescription()))
                    .append("\n\n");
        }

        if (!unavailableTerms.isEmpty()) {

            result.append("**NOT AVAILABLE IN OUR STORE**\n");

            for (String term : unavailableTerms) {
                result.append("• ")
                        .append(term)
                        .append("\n");
            }

            result.append("\n");
        }

        // Suggest real alternatives if a requested product is missing.
        if (!unavailableTerms.isEmpty()
                && matchedProducts.get(0).getPrice() != null) {

            Product reference = matchedProducts.get(0);

            List<Product> alternatives = products.stream()
                    .filter(this::isAvailable)
                    .filter(p -> !matchedProducts.contains(p))
                    .filter(p -> p.getCategory() != null
                            && p.getCategory().equalsIgnoreCase("Electronics"))
                    .sorted(Comparator.comparing(
                            p -> p.getPrice().subtract(
                                    reference.getPrice()
                            ).abs()
                    ))
                    .limit(2)
                    .toList();

            if (!alternatives.isEmpty()) {

                result.append("**AVAILABLE ALTERNATIVES**\n");

                for (Product alternative : alternatives) {

                    result.append("• ")
                            .append(safe(alternative.getName()))
                            .append(" - ₹")
                            .append(alternative.getPrice().toPlainString())
                            .append("\n   Stock: ")
                            .append(alternative.getStock())
                            .append("\n");
                }
            }
        }

        return result.toString();
    }

    // ==========================================
    // GEMINI AI RESPONSE
    // ==========================================

    private String getGeminiResponse(
            String userMessage,
            List<Product> products) {

        String catalog = products.stream()
                .map(product ->
                        "Name: " + safe(product.getName())
                        + ", Price: ₹" + (
                                product.getPrice() == null
                                        ? "Not available"
                                        : product.getPrice().toPlainString())
                        + ", Category: " + safe(product.getCategory())
                        + ", Stock: " + product.getStock()
                        + ", Description: " + safe(product.getDescription())
                )
                .collect(Collectors.joining("\n"));

        String prompt = """
                You are SmartShopAI, a friendly shopping assistant.

                Follow these rules carefully:

                1. Use ONLY products in the supplied catalog.
                2. Never invent product names or prices.
                3. Never invent stock quantities.
                4. Recommend only products with stock greater than zero.
                5. If a product is unavailable, clearly say so.
                6. Never claim that a discount or offer exists unless provided.
                7. Use Indian Rupees.
                8. Be friendly, concise and helpful.
                9. Do not recommend products that are not in the catalog.
                10. If you cannot answer from the catalog, say so honestly.
                11. Keep answers concise and use readable lists when useful.

                STORE CATALOG:
                """ + catalog + """

                CUSTOMER QUESTION:
                """ + userMessage;

        try {

            String response = chatClient.prompt()
                    .user(prompt)
                    .call()
                    .content();

            if (response == null || response.isBlank()) {
                return getFallbackResponse(userMessage, products);
            }

            return response.trim();

        } catch (Exception exception) {

            System.err.println(
                    "Gemini error: " + exception.getMessage()
            );

            return getFallbackResponse(userMessage, products);
        }
    }

    // ==========================================
    // JAVA FALLBACK
    // ==========================================

    private String getFallbackResponse(
            String message,
            List<Product> products) {

        String normalized = message.toLowerCase(Locale.ROOT);

        // Preserve product-intent handling even if Gemini fails.
        if (isCheapestRequest(normalized)) {
            return getCheapestProducts(
                    products,
                    isSingularProductRequest(normalized) ? 1 : 10
            );
        }

        if (isExpensiveRequest(normalized)) {
            return getMostExpensiveProducts(
                    products,
                    isSingularProductRequest(normalized) ? 1 : 10
            );
        }

        BigDecimal budget = extractBudget(normalized);

        if (budget != null) {
            return getProductsWithinBudget(products, budget);
        }

        List<Product> matching =
                findMentionedProducts(normalized, products);

        if (!matching.isEmpty()) {
            return getProductDetails(matching);
        }

        return "I'm here to help you shop!\n\n"
                + "You can ask me questions such as:\n"
                + "• Show me the cheapest products\n"
                + "• Suggest products under ₹10000\n"
                + "• Compare iPhone and OnePlus\n"
                + "• Tell me about a product\n"
                + "• Show me the most expensive product";
    }

    // ==========================================
    // NULL-SAFE STRING
    // ==========================================

    private String safe(String value) {

        return value == null || value.isBlank()
                ? "Not available"
                : value;
    }
}
