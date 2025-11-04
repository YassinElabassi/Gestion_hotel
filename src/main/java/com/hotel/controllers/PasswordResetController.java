package com.hotel.controllers;

import com.hotel.services.PasswordResetService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:3000", "http://192.168.11.219:3000"}, maxAge = 3600)
public class PasswordResetController {

    private final PasswordResetService passwordResetService;

    public PasswordResetController(PasswordResetService passwordResetService) {
        this.passwordResetService = passwordResetService;
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");

        // URL de base de votre application frontend
        String baseUrl = "http://localhost:3000"; // À adapter selon votre environnement

        boolean result = passwordResetService.requestPasswordReset(email, baseUrl);

        Map<String, String> response = new HashMap<>();
        if (result) {
            response.put("message", "Si l'email existe, un lien de réinitialisation a été envoyé.");
            return ResponseEntity.ok(response);
        } else {
            response.put("error", "Erreur lors du traitement de la demande.");
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PostMapping("/validate-reset-token")
    public ResponseEntity<?> validateResetToken(@RequestBody Map<String, String> request) {
        String token = request.get("token");

        boolean isValid = passwordResetService.validateToken(token);

        Map<String, Object> response = new HashMap<>();
        response.put("valid", isValid);

        return ResponseEntity.ok(response);
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        String token = request.get("token");
        String newPassword = request.get("newPassword");

        if (token == null || token.trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Token invalide");
        }

        if (newPassword == null || newPassword.length() < 6) {
            return ResponseEntity.badRequest().body("Le mot de passe doit contenir au moins 6 caractères");
        }

        boolean success = passwordResetService.resetPassword(token, newPassword);

        Map<String, Object> response = new HashMap<>();
        if (success) {
            response.put("message", "Mot de passe réinitialisé avec succès");
            return ResponseEntity.ok(response);
        } else {
            response.put("error", "Token invalide ou expiré");
            return ResponseEntity.badRequest().body(response);
        }
    }
}