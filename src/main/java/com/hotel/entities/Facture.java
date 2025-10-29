package com.hotel.entities;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "factures")
public class Facture {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_facture")
    private int idFacture;

    @Column(name = "date_emission", nullable = false)
    private LocalDate dateEmission;

    @Column(name = "montant_total", nullable = false)
    private double montantTotal;

    // Relation OneToOne avec Reservation
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reservation_id", nullable = false, unique = true)
    private Reservation reservation;

    // Relation OneToMany avec Paiement
    @OneToMany(mappedBy = "facture", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Paiement> paiements = new ArrayList<>();

    // Constructeurs
    public Facture() {
    }

    public Facture(LocalDate dateEmission, double montantTotal, Reservation reservation) {
        this.dateEmission = dateEmission;
        this.montantTotal = montantTotal;
        this.reservation = reservation;
    }

    // Getters et Setters
    public int getIdFacture() {
        return idFacture;
    }

    public void setIdFacture(int idFacture) {
        this.idFacture = idFacture;
    }

    public LocalDate getDateEmission() {
        return dateEmission;
    }

    public void setDateEmission(LocalDate dateEmission) {
        this.dateEmission = dateEmission;
    }

    public double getMontantTotal() {
        return montantTotal;
    }

    public void setMontantTotal(double montantTotal) {
        this.montantTotal = montantTotal;
    }

    public Reservation getReservation() {
        return reservation;
    }

    public void setReservation(Reservation reservation) {
        this.reservation = reservation;
    }

    public List<Paiement> getPaiements() {
        return paiements;
    }

    public void setPaiements(List<Paiement> paiements) {
        this.paiements = paiements;
    }

    // Méthodes métier
    public void afficherFacture() {
        System.out.println("========== FACTURE ==========");
        System.out.println("ID: " + idFacture);
        System.out.println("Date d'émission: " + dateEmission);
        System.out.println("Montant total: " + montantTotal + " DH");
        System.out.println("============================");
    }

    @Override
    public String toString() {
        return "Facture{" +
                "idFacture=" + idFacture +
                ", dateEmission=" + dateEmission +
                ", montantTotal=" + montantTotal +
                '}';
    }
}