package com.hotel.controllers;

import com.hotel.entities.Role;
import com.hotel.entities.Utilisateur;
import com.hotel.security.JwtUtil;
import com.hotel.services.UtilisateurService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:3000", "http://192.168.11.219:3000"}, maxAge = 3600)
public class AuthController {

    private final UtilisateurService service;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthController(UtilisateurService service, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.service = service;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Utilisateur utilisateur) {
        try {
            // FORCER le rôle CLIENT pour les inscriptions publiques
            utilisateur.setRole(Role.CLIENT);  // ← Sécurité supplémentaire

            // Chiffrer le mot de passe
            utilisateur.setMotDePasse(passwordEncoder.encode(utilisateur.getMotDePasse()));
            Utilisateur saved = service.register(utilisateur);

            // Générer le token JWT
            String token = jwtUtil.generateToken(saved.getEmail(), saved.getRole().name());

            Map<String, Object> response = new HashMap<>();
            response.put("user", mapUserToResponse(saved));
            response.put("token", token);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    @GetMapping("/test")
    public String test() {
        return "API Spring Boot is working!";
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Utilisateur loginReq) {
        Optional<Utilisateur> u = service.findByEmail(loginReq.getEmail());

        if (u.isPresent()) {
            Utilisateur user = u.get();

            if (passwordEncoder.matches(loginReq.getMotDePasse(), user.getMotDePasse())) {
                // Générer le token JWT
                String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());

                Map<String, Object> response = new HashMap<>();
                response.put("user", mapUserToResponse(user));
                response.put("token", token);

                return ResponseEntity.ok(response);
            }
        }
        return ResponseEntity.status(401).body("Email ou mot de passe incorrect");
    }

    private Map<String, Object> mapUserToResponse(Utilisateur user) {
        Map<String, Object> userResponse = new HashMap<>();
        userResponse.put("id", user.getId());
        userResponse.put("nom", user.getNom());
        userResponse.put("prenom", user.getPrenom());
        userResponse.put("email", user.getEmail());
        userResponse.put("role", user.getRole());
        return userResponse;
    }
}