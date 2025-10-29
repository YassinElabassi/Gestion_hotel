package com.hotel.entities;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "chambres")
public class Chambre {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_chambre")
    private int idChambre;

    @Column(name = "numero", nullable = false, unique = true, length = 10)
    private String numero;

    @Column(name = "type", nullable = false, length = 50)
    private String type; // "Simple", "Double", "Suite", etc.

    @Column(name = "prix_par_nuit", nullable = false)
    private double prixParNuit;

    @Column(name = "statut", nullable = false, length = 50)
    private String statut; // "disponible", "occupée", "en maintenance"

    // Relation OneToMany avec Reservation
    @OneToMany(mappedBy = "chambre", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Reservation> reservations = new ArrayList<>();

    // Constructeurs
    public Chambre() {
    }

    public Chambre(String numero, String type, double prixParNuit, String statut) {
        this.numero = numero;
        this.type = type;
        this.prixParNuit = prixParNuit;
        this.statut = statut;
    }

    // Getters et Setters
    public int getIdChambre() {
        return idChambre;
    }

    public void setIdChambre(int idChambre) {
        this.idChambre = idChambre;
    }

    public String getNumero() {
        return numero;
    }

    public void setNumero(String numero) {
        this.numero = numero;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public double getPrixParNuit() {
        return prixParNuit;
    }

    public void setPrixParNuit(double prixParNuit) {
        this.prixParNuit = prixParNuit;
    }

    public String getStatut() {
        return statut;
    }

    public void setStatut(String statut) {
        this.statut = statut;
    }

    public List<Reservation> getReservations() {
        return reservations;
    }

    public void setReservations(List<Reservation> reservations) {
        this.reservations = reservations;
    }

    // Méthodes métier
    public void mettreAJourStatut(String nouveauStatut) {
        this.statut = nouveauStatut;
    }

    @Override
    public String toString() {
        return "Chambre{" +
                "idChambre=" + idChambre +
                ", numero='" + numero + '\'' +
                ", type='" + type + '\'' +
                ", prixParNuit=" + prixParNuit +
                ", statut='" + statut + '\'' +
                '}';
    }
}