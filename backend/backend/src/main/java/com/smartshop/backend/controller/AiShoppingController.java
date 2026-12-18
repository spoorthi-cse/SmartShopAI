
package com.smartshop.backend.controller;

import com.smartshop.backend.service.AiShoppingService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = {
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://192.168.1.2:3000"
})
public class AiShoppingController {

    private final AiShoppingService aiShoppingService;

    public AiShoppingController(AiShoppingService aiShoppingService) {
        this.aiShoppingService = aiShoppingService;
    }

    @PostMapping("/chat")
    public ResponseEntity<Map<String, String>> chat(
            @RequestBody Map<String, String> request) {

        String message = request.get("message");

        if (message == null || message.isBlank()) {
            return ResponseEntity.badRequest().body(
                    Map.of("response", "Please enter a shopping question.")
            );
        }

        try {
            System.out.println("AI Chat Request: " + message);

            String response =
                    aiShoppingService.getShoppingAdvice(message);

            System.out.println("AI Chat Response generated successfully.");

            return ResponseEntity.ok(
                    Map.of("response", response)
            );

        } catch (Exception ex) {

            ex.printStackTrace();

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of(
                            "response",
                            "Sorry! Our shopping assistant encountered an error. Please try again."
                    ));
        }
    }
}
