package com.hotel;

import com.hotel.entities.*;
import com.hotel.util.HibernateUtil;
import org.hibernate.Session;
import org.hibernate.Transaction;

import java.time.LocalDate;

public class Main {
    public static void main(String[] args) {

        System.out.println("========================================");
        System.out.println("Test de création de la base de données");
        System.out.println("========================================\n");

        Transaction transaction = null;

        try (Session session = HibernateUtil.getSessionFactory().openSession()) {

            // Démarrer une transaction
            transaction = session.beginTransaction();

            // 1. Créer un utilisateur (Client)
            Utilisateur client = new Utilisateur(
                    "Alami",
                    "Hassan",
                    "hassan.alami@email.com",
                    "password123",
                    "Client"
            );
            session.persist(client);
            System.out.println("✓ Utilisateur créé: " + client);

            // 2. Créer une chambre
            Chambre chambre = new Chambre(
                    "101",
                    "Suite",
                    500.0,
                    "disponible"
            );
            session.persist(chambre);
            System.out.println("✓ Chambre créée: " + chambre);

            // 3. Créer une réservation
            Reservation reservation = new Reservation(
                    LocalDate.now(),
                    LocalDate.now().plusDays(3),
                    "confirmée",
                    client,
                    chambre
            );
            session.persist(reservation);
            System.out.println("✓ Réservation créée: " + reservation);

            // 4. Calculer et créer la facture
            double montantTotal = reservation.calculerMontant();
            Facture facture = new Facture(
                    LocalDate.now(),
                    montantTotal,
                    reservation
            );
            session.persist(facture);
            System.out.println("✓ Facture créée: " + facture);

            // 5. Créer un paiement
            Paiement paiement = new Paiement(
                    LocalDate.now(),
                    montantTotal,
                    "carte",
                    facture
            );
            session.persist(paiement);
            System.out.println("✓ Paiement créé: " + paiement);

            // Valider la transaction
            transaction.commit();

            System.out.println("\n========================================");
            System.out.println("✓ SUCCÈS! Base de données créée avec succès!");
            System.out.println("✓ Toutes les tables ont été générées!");
            System.out.println("✓ Les données de test ont été insérées!");
            System.out.println("========================================");

        } catch (Exception e) {
            if (transaction != null) {
                transaction.rollback();
            }
            System.err.println("✗ ERREUR: " + e.getMessage());
            e.printStackTrace();
        } finally {
            HibernateUtil.shutdown();
        }
    }
}