import React, { useState, useEffect } from "react";
import api from "../api";
import "./Dashboard.css";
import { useNavigate } from "react-router-dom";

function DashboardAdmin() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const [users, setUsers] = useState([]);
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [showProfileDropdown, setShowProfileDropdown] = useState(false);
    const [newUser, setNewUser] = useState({
        nom: "", prenom: "", email: "", motDePasse: "", role: "CLIENT"
    });
    const [loading, setLoading] = useState(true);
    const [activeMenu, setActiveMenu] = useState("dashboard");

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

    // Charger tous les utilisateurs
    const loadUsers = async () => {
        try {
            const res = await api.get("/admin/users");
            setUsers(res.data);
        } catch (err) {
            console.error("Erreur chargement utilisateurs:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const handleAddUser = async (e) => {
        e.preventDefault();
        try {
            await api.post("/admin/users", newUser);
            alert("Utilisateur ajouté !");
            setShowAddForm(false);
            setNewUser({ nom: "", prenom: "", email: "", motDePasse: "", role: "CLIENT" });
            loadUsers();
        } catch (err) {
            alert("Erreur: " + (err.response?.data || "Erreur serveur"));
        }
    };

    const handleEditUser = (user) => {
        setEditingUser(user);
        setNewUser({
            nom: user.nom,
            prenom: user.prenom,
            email: user.email,
            motDePasse: "",
            role: user.role
        });
        setShowAddForm(true);
    };

    const handleUpdateUser = async (e) => {
        e.preventDefault();
        try {
            const userData = { ...newUser };
            if (!userData.motDePasse) {
                delete userData.motDePasse;
            }

            await api.put(`/admin/users/${editingUser.id}`, userData);
            alert("Utilisateur modifié !");
            setShowAddForm(false);
            setEditingUser(null);
            setNewUser({ nom: "", prenom: "", email: "", motDePasse: "", role: "CLIENT" });
            loadUsers();
        } catch (err) {
            alert("Erreur: " + (err.response?.data || "Erreur serveur"));
        }
    };

    const handleDeleteUser = async (userId) => {
        if (window.confirm("Supprimer cet utilisateur ?")) {
            try {
                await api.delete(`/admin/users/${userId}`);
                loadUsers();
            } catch (err) {
                alert("Erreur suppression: " + (err.response?.data || "Erreur serveur"));
            }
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
                    <span>Dashboard</span>
                </div>
                <div className={`menu-item ${activeMenu === "chambres" ? "active" : ""}`} onClick={() => setActiveMenu("chambres")}>
                    <span>🛏</span>
                    <span>Chambres</span>
                </div>
                <div className={`menu-item ${activeMenu === "reservations" ? "active" : ""}`} onClick={() => setActiveMenu("reservations")}>
                    <span>📅</span>
                    <span>Réservations</span>
                </div>
                <div className={`menu-item ${activeMenu === "clients" ? "active" : ""}`} onClick={() => setActiveMenu("clients")}>
                    <span>👥</span>
                    <span>Clients</span>
                </div>
                <div className={`menu-item ${activeMenu === "employes" ? "active" : ""}`} onClick={() => setActiveMenu("employes")}>
                    <span>👨‍💼</span>
                    <span>Employés</span>
                </div>
                <div className={`menu-item ${activeMenu === "rapports" ? "active" : ""}`} onClick={() => setActiveMenu("rapports")}>
                    <span>📈</span>
                    <span>Rapports</span>
                </div>
                <div className="menu-item logout-item" onClick={handleLogout}>
                    <span>🚪</span>
                    <span>Déconnexion</span>
                </div>
            </div>

            {/* Main Content */}
            <div className="main-content">
                <div className="top-bar">
                    <h1 className="page-title">Tableau de bord Admin</h1>
                    <div className="user-info">
                        <div className="user-details">
                            <div style={{fontWeight: 600}}>{user.user?.prenom || "Admin"} {user.user?.nom || "Principal"}</div>
                            <div style={{fontSize: "0.85em", color: "#666"}}>{user.user?.email || "admin@hotelms.com"}</div>
                        </div>
                        <div className="avatar-dropdown">
                            <div
                                className="avatar"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setShowProfileDropdown(!showProfileDropdown);
                                }}
                            >
                                {getInitials(user.user?.nom, user.user?.prenom) || "AP"}
                            </div>
                            {showProfileDropdown && (
                                <div className="dropdown-menu">
                                    <button
                                        className="dropdown-item"
                                        onClick={() => {
                                            // Rediriger vers la page de profil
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

                {/* Stats Grid */}
                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-info">
                            <h3>{users.filter(u => u.role === 'CLIENT').length}</h3>
                            <p>Clients inscrits</p>
                        </div>
                        <div className="stat-icon icon-purple">👥</div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-info">
                            <h3>{users.filter(u => u.role === 'RECEPTIONNISTE').length}</h3>
                            <p>Réceptionnistes</p>
                        </div>
                        <div className="stat-icon icon-green">👨‍💼</div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-info">
                            <h3>{users.filter(u => u.role === 'ADMIN').length}</h3>
                            <p>Administrateurs</p>
                        </div>
                        <div className="stat-icon icon-orange">🔧</div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-info">
                            <h3>{users.length}</h3>
                            <p>Total utilisateurs</p>
                        </div>
                        <div className="stat-icon icon-red">📊</div>
                    </div>
                </div>

                {/* Gestion des utilisateurs */}
                <div className="recent-section">
                    <div className="section-header">
                        <h3 className="chart-title">Gestion des Utilisateurs</h3>
                        <button
                            className="btn btn-primary"
                            onClick={() => {
                                setShowAddForm(!showAddForm);
                                setEditingUser(null);
                                setNewUser({ nom: "", prenom: "", email: "", motDePasse: "", role: "CLIENT" });
                            }}
                        >
                            {showAddForm ? "Annuler" : "➕ Ajouter Utilisateur"}
                        </button>
                    </div>

                    {/* Formulaire Ajout/Modification */}
                    {showAddForm && (
                        <div className="form-card">
                            <h5>{editingUser ? "Modifier Utilisateur" : "Nouvel Utilisateur"}</h5>
                            <form onSubmit={editingUser ? handleUpdateUser : handleAddUser}>
                                <div className="form-row">
                                    <div className="form-group">
                                        <input className="form-control" placeholder="Nom"
                                               value={newUser.nom} onChange={e => setNewUser({...newUser, nom: e.target.value})} required />
                                    </div>
                                    <div className="form-group">
                                        <input className="form-control" placeholder="Prénom"
                                               value={newUser.prenom} onChange={e => setNewUser({...newUser, prenom: e.target.value})} required />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <input className="form-control" placeholder="Email" type="email"
                                           value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} required />
                                </div>
                                <div className="form-group">
                                    <input className="form-control" placeholder="Mot de passe" type="password"
                                           value={newUser.motDePasse}
                                           onChange={e => setNewUser({...newUser, motDePasse: e.target.value})}
                                           required={!editingUser} />
                                    {editingUser && <small className="text-muted">Laissez vide pour ne pas modifier le mot de passe</small>}
                                </div>
                                <div className="form-group">
                                    <select className="form-control" value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})}>
                                        <option value="CLIENT">Client</option>
                                        <option value="RECEPTIONNISTE">Réceptionniste</option>
                                        <option value="ADMIN">Admin</option>
                                    </select>
                                </div>
                                <button type="submit" className="btn btn-success">
                                    {editingUser ? "Modifier Utilisateur" : "Créer Utilisateur"}
                                </button>
                            </form>
                        </div>
                    )}

                    {/* Liste des utilisateurs */}
                    {loading ? (
                        <div className="loading-center">
                            <div className="spinner"></div>
                            <p>Chargement des utilisateurs...</p>
                        </div>
                    ) : users.length === 0 ? (
                        <div className="empty-state">
                            <p>Aucun utilisateur trouvé</p>
                            <button className="btn btn-primary" onClick={loadUsers}>
                                🔄 Recharger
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
                                <th>Actions</th>
                            </tr>
                            </thead>
                            <tbody>
                            {users.map(userItem => (
                                <tr key={userItem.id}>
                                    <td>#{userItem.id}</td>
                                    <td>{userItem.nom}</td>
                                    <td>{userItem.prenom}</td>
                                    <td>{userItem.email}</td>
                                    <td>
                                            <span className={`status-badge ${
                                                userItem.role === 'ADMIN' ? 'status-admin' :
                                                    userItem.role === 'RECEPTIONNISTE' ? 'status-reception' : 'status-client'
                                            }`}>
                                                {userItem.role}
                                            </span>
                                    </td>
                                    <td>
                                        <div className="action-buttons">
                                            <button
                                                className="btn btn-edit"
                                                onClick={() => handleEditUser(userItem)}
                                            >
                                                ✏️ Modifier
                                            </button>
                                            <button
                                                className="btn btn-delete"
                                                onClick={() => handleDeleteUser(userItem.id)}
                                                disabled={userItem.role === 'ADMIN'}
                                            >
                                                🗑️ Supprimer
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}

export default DashboardAdmin;