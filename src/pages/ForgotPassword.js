import React, { useState } from 'react';
import api from '../api';
import './Auth.css';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [emailSent, setEmailSent] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setMessage('');

        try {
            console.log('Envoi de la demande pour:', email);

            const response = await api.post('/auth/forgot-password', {
                email: email
            });

            console.log('Réponse reçue:', response);
            setMessage(response.data.message);
            setEmailSent(true);
        } catch (err) {
            console.error('Erreur détaillée:', err);

            if (err.response?.data?.error) {
                setError(err.response.data.error);
            } else if (err.message === 'Network Error') {
                setError('Erreur de connexion au serveur. Vérifiez que le serveur est démarré.');
            } else {
                setError('Erreur lors de l\'envoi de la demande: ' + (err.message || 'Erreur inconnue'));
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                {/* Section Image */}
                <div className="auth-image">
                    <div className="auth-image-content">
                        <span className="hotel-icon">🏨</span>
                        <h1>Réinitialisation</h1>
                        <p>Recevez un lien pour réinitialiser votre mot de passe</p>
                    </div>
                </div>

                {/* Section Formulaire */}
                <div className="auth-form">
                    <div className="form-header">
                        <div className="logo">HotelMS</div>
                        <p className="subtitle">Mot de passe oublié</p>
                    </div>

                    <div className="auth-form-content">
                        {!emailSent ? (
                            <>
                                <div className="forgot-password-info">
                                    🔒 Entrez votre adresse email. Nous vous enverrons un lien pour réinitialiser votre mot de passe.
                                </div>

                                <form onSubmit={handleSubmit}>
                                    <div className="form-group">
                                        <label>Adresse email</label>
                                        <input
                                            type="email"
                                            className="form-input"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="votre@email.com"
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
                                        {loading ? 'Envoi en cours...' : 'Envoyer le lien de réinitialisation'}
                                    </button>
                                </form>

                                <div className="auth-link">
                                    <span>Vous souvenez-vous de votre mot de passe?</span>
                                    <a href="/">Se connecter</a>
                                </div>
                            </>
                        ) : (
                            <div className="success-state">
                                <span className="success-icon-large">✅</span>
                                <h3>Email envoyé !</h3>
                                <p>Un lien de réinitialisation a été envoyé à l'adresse :</p>
                                <p style={{fontWeight: 'bold', color: '#667eea'}}>{email}</p>
                                <div className="success-note">
                                    📧 Vérifiez votre boîte de réception et suivez les instructions pour réinitialiser votre mot de passe.
                                </div>
                                <div className="success-actions">
                                    <a href="/" className="back-to-login">
                                        ← Retour à la page de connexion
                                    </a>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;