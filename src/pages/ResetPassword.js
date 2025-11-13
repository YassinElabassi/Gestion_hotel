import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api';
import './Auth.css';

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const token = searchParams.get('token');

    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [tokenValid, setTokenValid] = useState(null);
    const [passwordReset, setPasswordReset] = useState(false);

    useEffect(() => {
        const validateToken = async () => {
            if (!token) {
                setTokenValid(false);
                setError('Token manquant dans l\'URL');
                return;
            }

            try {
                const response = await api.post('/auth/validate-reset-token', { token });
                setTokenValid(response.data.valid);
                if (!response.data.valid) {
                    setError('Lien de réinitialisation invalide ou expiré');
                }
            } catch (err) {
                setTokenValid(false);
                setError(err.response?.data?.error || 'Erreur de validation du token');
            }
        };

        validateToken();
    }, [token]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (newPassword !== confirmPassword) {
            setError('Les mots de passe ne correspondent pas');
            return;
        }

        if (newPassword.length < 6) {
            setError('Le mot de passe doit contenir au moins 6 caractères');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const response = await api.post('/auth/reset-password', {
                token,
                newPassword
            });

            setMessage(response.data.message);
            setPasswordReset(true);

            setTimeout(() => {
                navigate('/');
            }, 3000);
        } catch (err) {
            setError(err.response?.data?.error || 'Erreur lors de la réinitialisation');
        } finally {
            setLoading(false);
        }
    };

    if (tokenValid === null) {
        return (
            <div className="auth-page">
                <div className="auth-container">
                    <div className="auth-form" style={{textAlign: 'center', padding: '60px'}}>
                        <div className="spinner" style={{margin: '0 auto 20px', width: '40px', height: '40px'}}></div>
                        <p>Vérification du lien de réinitialisation...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (!tokenValid) {
        return (
            <div className="auth-page">
                <div className="auth-container">
                    <div className="auth-form">
                        <div className="form-header">
                            <div className="logo">HotelMS</div>
                            <p className="subtitle">Lien invalide</p>
                        </div>

                        <div className="auth-form-content">
                            <div className="error-message" style={{textAlign: 'center'}}>
                                <span className="error-icon">⚠️</span>
                                <div>
                                    <strong>Lien de réinitialisation invalide ou expiré</strong>
                                    <p style={{marginTop: '10px', fontSize: '0.9em'}}>
                                        Ce lien a peut-être déjà été utilisé ou a expiré.
                                    </p>
                                </div>
                            </div>

                            <div className="success-actions" style={{textAlign: 'center'}}>
                                <a href="/forgot-password" className="back-to-login">
                                    Demander un nouveau lien
                                </a>
                                <br />
                                <a href="/" className="back-to-login" style={{marginTop: '10px'}}>
                                    ← Retour à la connexion
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (passwordReset) {
        return (
            <div className="auth-page">
                <div className="auth-container">
                    <div className="auth-form">
                        <div className="form-header">
                            <div className="logo">HotelMS</div>
                            <p className="subtitle">Mot de passe réinitialisé</p>
                        </div>

                        <div className="auth-form-content">
                            <div className="success-state">
                                <span className="success-icon-large">✅</span>
                                <h3>Réinitialisation réussie !</h3>
                                <p>Votre mot de passe a été modifié avec succès.</p>
                                <div className="success-note">
                                    Vous allez être redirigé vers la page de connexion...
                                </div>
                                <div className="success-actions">
                                    <a href="/" className="back-to-login">
                                        Se connecter maintenant
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="auth-page">
            <div className="auth-container">
                {/* Section Image */}
                <div className="auth-image">
                    <div className="auth-image-content">
                        <span className="hotel-icon">🔒</span>
                        <h1>Nouveau mot de passe</h1>
                        <p>Créez un nouveau mot de passe sécurisé</p>
                    </div>
                </div>

                {/* Section Formulaire */}
                <div className="auth-form">
                    <div className="form-header">
                        <div className="logo">HotelMS</div>
                        <p className="subtitle">Nouveau mot de passe</p>
                    </div>

                    <div className="auth-form-content">
                        <div className="forgot-password-info">
                            🔒 Créez un nouveau mot de passe pour votre compte
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Nouveau mot de passe</label>
                                <input
                                    type="password"
                                    className="form-input"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="Minimum 6 caractères"
                                    required
                                    minLength="6"
                                    disabled={loading}
                                />
                                <div className="password-hint">Minimum 6 caractères</div>
                            </div>

                            <div className="form-group">
                                <label>Confirmer le mot de passe</label>
                                <input
                                    type="password"
                                    className="form-input"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="Retapez votre mot de passe"
                                    required
                                    disabled={loading}
                                />
                            </div>

                            {error && (
                                <div className="error-message">
                                    <span className="error-icon">⚠️</span>
                                    {error}
                                </div>
                            )}

                            {message && (
                                <div className="success-message">
                                    <span className="success-icon">✅</span>
                                    {message}
                                </div>
                            )}

                            <button
                                type="submit"
                                className="btn-auth"
                                disabled={loading}
                            >
                                {loading && <div className="spinner"></div>}
                                {loading ? 'Réinitialisation...' : 'Réinitialiser le mot de passe'}
                            </button>
                        </form>

                        <div className="auth-link">
                            <span>Vous souvenez-vous de votre mot de passe?</span>
                            <a href="/">Se connecter</a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResetPassword;