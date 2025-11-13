import React, { useState, useEffect } from "react";
import "./Dashboard.css";
import { useNavigate } from "react-router-dom";
import api from "../api";

function DashboardClient() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const [activeMenu, setActiveMenu] = useState("dashboard");
    const [showProfileForm, setShowProfileForm] = useState(false);
    const [showProfileDropdown, setShowProfileDropdown] = useState(false);
    const [profileData, setProfileData] = useState({
        nom: user.user?.nom || "",
        prenom: user.user?.prenom || "",
        email: user.user?.email || "",
        motDePasse: ""
    });

    // Fermer le dropdown quand on clique ailleurs
    useEffect(() => {
        const handleClickOutside = () => {
            setShowProfileDropdown(false);
        };

        document.addEventListener('click', handleClickOutside);
        return () => {
            document.removeEventListener('click', handleClickOutside);
        };
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        navigate("/");
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        try {
            const response = await api.put('/auth/me', {
                nom: profileData.nom,
                prenom: profileData.prenom,
                email: profileData.email,
                motDePasse: profileData.motDePasse || undefined
            });

            alert("Profil modifié avec succès!");
            setShowProfileForm(false);

            // Mettre à jour le localStorage
            const updatedUser = {
                ...user,
                user: {
                    ...user.user,
                    ...response.data
                }
            };
            localStorage.setItem("user", JSON.stringify(updatedUser));

            // Recharger la page pour mettre à jour les données
            window.location.reload();

        } catch (err) {
            alert("Erreur lors de la modification du profil: " + (err.response?.data || err.message));
        }
    };

    const getInitials = (nom, prenom) => {
        return ((nom?.[0] || '') + (prenom?.[0] || '')).toUpperCase();
    };

    return (
        <div className="dashboard-container">
            {/* Sidebar */}
            <div className="sidebar">
                <div className="logo">🏨 HotelMS</div>
                <div className={`menu-item ${activeMenu === "dashboard" ? "active" : ""}`} onClick={() => setActiveMenu("dashboard")}>
                    <span>📊</span>
                    <span>Tableau de bord</span>
                </div>
                <div className={`menu-item ${activeMenu === "reservations" ? "active" : ""}`} onClick={() => setActiveMenu("reservations")}>
                    <span>📅</span>
                    <span>Mes réservations</span>
                </div>
                <div className={`menu-item ${activeMenu === "profile" ? "active" : ""}`} onClick={() => {
                    setActiveMenu("profile");
                    setShowProfileForm(true);
                }}>
                    <span>👤</span>
                    <span>Mon profil</span>
                </div>
                <div className={`menu-item ${activeMenu === "factures" ? "active" : ""}`} onClick={() => setActiveMenu("factures")}>
                    <span>💰</span>
                    <span>Mes factures</span>
                </div>
                <div className="menu-item logout-item" onClick={handleLogout}>
                    <span>🚪</span>
                    <span>Déconnexion</span>
                </div>
            </div>

            {/* Main Content */}
            <div className="main-content">
                {/* Top Bar avec avatar cliquable */}
                <div className="top-bar">
                    <h1 className="page-title">Mon Espace Client</h1>
                    <div className="user-info">
                        <div className="user-details">
                            <div style={{fontWeight: 600}}>Bienvenue, {user.user?.prenom || "Client"} {user.user?.nom || ""}</div>
                            <div style={{fontSize: "0.85em", color: "#666"}}>{user.user?.email || "client@hotelms.com"}</div>
                        </div>
                        <div className="avatar-dropdown">
                            <div
                                className="avatar"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setShowProfileDropdown(!showProfileDropdown);
                                }}
                            >
                                {getInitials(user.user?.nom, user.user?.prenom) || "CL"}
                            </div>
                            {showProfileDropdown && (
                                <div className="dropdown-menu">
                                    <button
                                        className="dropdown-item"
                                        onClick={() => {
                                            setShowProfileForm(true);
                                            setShowProfileDropdown(false);
                                        }}
                                    >
                                        👤 Mon Profil
                                    </button>
                                    <button
                                        className="dropdown-item"
                                        onClick={handleLogout}
                                    >
                                        🚪 Déconnexion
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Formulaire de profil */}
                {showProfileForm && (
                    <div className="form-card">
                        <div className="section-header">
                            <h3>Modifier mon profil</h3>
                            <button
                                className="btn btn-secondary"
                                onClick={() => setShowProfileForm(false)}
                            >
                                ✕ Fermer
                            </button>
                        </div>
                        <form onSubmit={handleProfileUpdate}>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Nom</label>
                                    <input
                                        className="form-control"
                                        value={profileData.nom}
                                        onChange={e => setProfileData({...profileData, nom: e.target.value})}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Prénom</label>
                                    <input
                                        className="form-control"
                                        value={profileData.prenom}
                                        onChange={e => setProfileData({...profileData, prenom: e.target.value})}
                                    />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <input
                                    className="form-control"
                                    type="email"
                                    value={profileData.email}
                                    onChange={e => setProfileData({...profileData, email: e.target.value})}
                                />
                            </div>
                            <div className="form-group">
                                <label>Nouveau mot de passe</label>
                                <input
                                    className="form-control"
                                    type="password"
                                    placeholder="Laissez vide pour ne pas modifier"
                                    value={profileData.motDePasse}
                                    onChange={e => setProfileData({...profileData, motDePasse: e.target.value})}
                                />
                            </div>
                            <div className="action-buttons">
                                <button type="submit" className="btn btn-success">Enregistrer</button>
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => setShowProfileForm(false)}
                                >
                                    Annuler
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Contenu principal (masqué quand le formulaire de profil est ouvert) */}
                {!showProfileForm && (
                    <>
                        {/* Stats Grid */}
                        <div className="stats-grid">
                            <div className="stat-card">
                                <div className="stat-info">
                                    <h3>2</h3>
                                    <p>Réservations actives</p>
                                </div>
                                <div className="stat-icon icon-purple">📅</div>
                            </div>

                            <div className="stat-card">
                                <div className="stat-info">
                                    <h3>5</h3>
                                    <p>Réservations totales</p>
                                </div>
                                <div className="stat-icon icon-green">📊</div>
                            </div>

                            <div className="stat-card">
                                <div className="stat-info">
                                    <h3>1</h3>
                                    <p>Prochaine arrivée</p>
                                </div>
                                <div className="stat-icon icon-orange">🔔</div>
                            </div>

                            <div className="stat-card">
                                <div className="stat-info">
                                    <h3>0</h3>
                                    <p>Factures en attente</p>
                                </div>
                                <div className="stat-icon icon-red">💰</div>
                            </div>
                        </div>

                        {/* Réservations récentes */}
                        <div className="recent-section">
                            <h3 className="chart-title">Mes réservations récentes</h3>
                            <table className="recent-table">
                                <thead>
                                <tr>
                                    <th>Référence</th>
                                    <th>Chambre</th>
                                    <th>Date d'arrivée</th>
                                    <th>Date de départ</th>
                                    <th>Montant</th>
                                    <th>Statut</th>
                                    <th>Actions</th>
                                </tr>
                                </thead>
                                <tbody>
                                <tr>
                                    <td>#RES-001</td>
                                    <td>Double Deluxe - 301</td>
                                    <td>15 Nov 2025</td>
                                    <td>20 Nov 2025</td>
                                    <td>2 500 MAD</td>
                                    <td><span className="status-badge status-confirmed">Confirmée</span></td>
                                    <td>
                                        <div className="action-buttons">
                                            <button className="btn btn-view">Détails</button>
                                        </div>
                                    </td>
                                </tr>
                                <tr>
                                    <td>#RES-002</td>
                                    <td>Suite Executive - 401</td>
                                    <td>01 Déc 2025</td>
                                    <td>05 Déc 2025</td>
                                    <td>4 200 MAD</td>
                                    <td><span className="status-badge status-pending">En attente</span></td>
                                    <td>
                                        <div className="action-buttons">
                                            <button className="btn btn-edit">Modifier</button>
                                        </div>
                                    </td>
                                </tr>
                                <tr>
                                    <td>#RES-003</td>
                                    <td>Chambre Simple - 105</td>
                                    <td>10 Oct 2025</td>
                                    <td>12 Oct 2025</td>
                                    <td>800 MAD</td>
                                    <td><span className="status-badge status-cancelled">Terminée</span></td>
                                    <td>
                                        <div className="action-buttons">
                                            <button className="btn btn-view">Facture</button>
                                        </div>
                                    </td>
                                </tr>
                                </tbody>
                            </table>
                        </div>

                        {/* Section services */}
                        <div className="charts-grid">
                            <div className="chart-card">
                                <h3 className="chart-title">Services disponibles</h3>
                                <div className="services-list">
                                    <div className="service-item">🍽️ Restaurant 24h/24</div>
                                    <div className="service-item">🏊 Piscine chauffée</div>
                                    <div className="service-item">💆 Spa & Bien-être</div>
                                    <div className="service-item">🚗 Parking sécurisé</div>
                                    <div className="service-item">📶 WiFi gratuit</div>
                                </div>
                            </div>

                            <div className="chart-card">
                                <h3 className="chart-title">Contact réception</h3>
                                <div className="contact-info">
                                    <p>📞 +212 5 22 22 22 22</p>
                                    <p>📧 reception@hotelms.com</p>
                                    <p>🕒 24h/24 - 7j/7</p>
                                    <button className="btn btn-primary" style={{marginTop: "15px"}}>
                                        📱 Contacter
                                    </button>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default DashboardClient;