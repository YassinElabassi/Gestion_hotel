import React, { useState, useEffect } from "react";
import api from "../api";
import "./Dashboard.css";
import { useNavigate } from "react-router-dom";

function DashboardReceptionniste() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const [activeMenu, setActiveMenu] = useState("dashboard");
    const [showProfileForm, setShowProfileForm] = useState(false);
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(false);
    const [profileData, setProfileData] = useState({
        nom: user.user?.nom || "",
        prenom: user.user?.prenom || "",
        email: user.user?.email || "",
        motDePasse: ""
    });
    const [showProfileDropdown, setShowProfileDropdown] = useState(false);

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

    // Charger les clients
    const loadClients = async () => {
        setLoading(true);
        try {
            console.log("Chargement des clients...");
            const response = await api.get('/auth/clients');
            console.log("Réponse clients:", response.data);
            setClients(response.data);
        } catch (err) {
            console.error("Erreur détaillée chargement clients:", err);
            console.error("Status:", err.response?.status);
            console.error("Data:", err.response?.data);
            alert("Erreur lors du chargement des clients: " + (err.response?.data?.message || err.message));
        } finally {
            setLoading(false);
        }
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

            window.location.reload();

        } catch (err) {
            alert("Erreur lors de la modification du profil: " + (err.response?.data || err.message));
        }
    };

    // Charger les clients quand le menu clients est actif
    useEffect(() => {
        if (activeMenu === "clients") {
            loadClients();
        }
    }, [activeMenu]);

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
                    <span>Réservations</span>
                </div>
                <div className={`menu-item ${activeMenu === "clients" ? "active" : ""}`} onClick={() => setActiveMenu("clients")}>
                    <span>👥</span>
                    <span>Clients</span>
                </div>
                <div className={`menu-item ${activeMenu === "chambres" ? "active" : ""}`} onClick={() => setActiveMenu("chambres")}>
                    <span>🛏</span>
                    <span>Chambres</span>
                </div>
                <div className="menu-item logout-item" onClick={handleLogout}>
                    <span>🚪</span>
                    <span>Déconnexion</span>
                </div>
            </div>

            {/* Main Content */}
            <div className="main-content">
                <div className="top-bar">
                    <h1 className="page-title">
                        {activeMenu === "dashboard" && "Tableau de bord Réceptionniste"}
                        {activeMenu === "clients" && "Gestion des Clients"}
                        {activeMenu === "reservations" && "Réservations"}
                        {activeMenu === "chambres" && "Gestion des Chambres"}
                    </h1>
                    <div className="user-info">
                        <div className="user-details">
                            <div style={{fontWeight: 600}}>{user.user?.prenom || "Réceptionniste"} {user.user?.nom || ""}</div>
                            <div style={{fontSize: "0.85em", color: "#666"}}>{user.user?.email || "reception@hotelms.com"}</div>
                        </div>
                        <div className="avatar-dropdown">
                            <div
                                className="avatar"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setShowProfileDropdown(!showProfileDropdown);
                                }}
                            >
                                {getInitials(user.user?.nom, user.user?.prenom) || "RE"}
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

                {/* Section Clients */}
                {activeMenu === "clients" && (
                    <div className="recent-section">
                        <div className="section-header">
                            <h3 className="chart-title">Liste des Clients</h3>
                            <button className="btn btn-primary" onClick={loadClients}>
                                🔄 Actualiser
                            </button>
                        </div>

                        {loading ? (
                            <div className="loading-center">
                                <div className="spinner"></div>
                                <p>Chargement des clients...</p>
                            </div>
                        ) : clients.length === 0 ? (
                            <div className="empty-state">
                                <p>Aucun client trouvé</p>
                                <button className="btn btn-primary" onClick={loadClients}>
                                    Réessayer
                                </button>
                            </div>
                        ) : (
                            <table className="recent-table">
                                <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Nom</th>
                                    <th>Prénom</th>
                                    <th>Email</th>
                                    <th>Rôle</th>
                                </tr>
                                </thead>
                                <tbody>
                                {clients.map(client => (
                                    <tr key={client.id}>
                                        <td>#{client.id}</td>
                                        <td>{client.nom}</td>
                                        <td>{client.prenom}</td>
                                        <td>{client.email}</td>
                                        <td>{client.role}</td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}

                {/* Dashboard principal */}
                {!showProfileForm && activeMenu === "dashboard" && (
                    <>
                        <div className="stats-grid">
                            <div className="stat-card">
                                <div className="stat-info">
                                    <h3>12</h3>
                                    <p>Chambres occupées</p>
                                </div>
                                <div className="stat-icon icon-purple">🛏</div>
                            </div>

                            <div className="stat-card">
                                <div className="stat-info">
                                    <h3>8</h3>
                                    <p>Chambres disponibles</p>
                                </div>
                                <div className="stat-icon icon-green">✅</div>
                            </div>

                            <div className="stat-card">
                                <div className="stat-info">
                                    <h3>3</h3>
                                    <p>Arrivées aujourd'hui</p>
                                </div>
                                <div className="stat-icon icon-orange">🔔</div>
                            </div>

                            <div className="stat-card">
                                <div className="stat-info">
                                    <h3>5</h3>
                                    <p>Départs aujourd'hui</p>
                                </div>
                                <div className="stat-icon icon-red">🚪</div>
                            </div>
                        </div>

                        {/* Réservations du jour */}
                        <div className="recent-section">
                            <h3 className="chart-title">Réservations du jour</h3>
                            <table className="recent-table">
                                <thead>
                                <tr>
                                    <th>Référence</th>
                                    <th>Client</th>
                                    <th>Chambre</th>
                                    <th>Statut</th>
                                    <th>Actions</th>
                                </tr>
                                </thead>
                                <tbody>
                                <tr>
                                    <td>#RES-001</td>
                                    <td>Jean Dupont</td>
                                    <td>Double Deluxe - 301</td>
                                    <td><span className="status-badge status-confirmed">Confirmée</span></td>
                                    <td>
                                        <div className="action-buttons">
                                            <button className="btn btn-view">Détails</button>
                                            <button className="btn btn-edit">Modifier</button>
                                        </div>
                                    </td>
                                </tr>
                                <tr>
                                    <td>#RES-002</td>
                                    <td>Marie Martin</td>
                                    <td>Suite Executive - 401</td>
                                    <td><span className="status-badge status-pending">En attente</span></td>
                                    <td>
                                        <div className="action-buttons">
                                            <button className="btn btn-success">Confirmer</button>
                                        </div>
                                    </td>
                                </tr>
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                {/* Placeholder pour autres menus */}
                {activeMenu === "reservations" && !showProfileForm && (
                    <div className="recent-section">
                        <h3 className="chart-title">Gestion des Réservations</h3>
                        <p>Interface réservations à implémenter...</p>
                    </div>
                )}

                {activeMenu === "chambres" && !showProfileForm && (
                    <div className="recent-section">
                        <h3 className="chart-title">Gestion des Chambres</h3>
                        <p>Interface chambres à implémenter...</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default DashboardReceptionniste;