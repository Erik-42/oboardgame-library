import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import * as api from '../../../services/api';
import './ForgotPassword.css';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [devUrl, setDevUrl] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    setDevUrl(null);
    try {
      const { data } = await api.forgotPassword(email);
      setSuccess(data.message || 'Si un compte existe, un email a été envoyé.');
      if (data.devResetUrl) setDevUrl(data.devResetUrl);
    } catch (err) {
      setError(err.response?.data?.message || 'Demande impossible.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-password">
      <form className="forgot-password__form" onSubmit={handleSubmit}>
        <h1 className="forgot-password__title">Mot de passe oublié</h1>
        <p className="forgot-password__hint">
          Indique ton email : tu recevras un lien de réinitialisation.
        </p>
        {error && <Message severity="error" text={error} className="w-full mb-3" />}
        {success && <Message severity="success" text={success} className="w-full mb-3" />}
        {devUrl && (
          <Message
            severity="info"
            className="w-full mb-3"
            text={`DEV — lien : ${devUrl}`}
          />
        )}
        <label className="forgot-password__label" htmlFor="forgot-email">
          Email
        </label>
        <InputText
          id="forgot-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full mb-3"
          required
          disabled={loading}
        />
        <Button
          type="submit"
          label={loading ? 'Envoi…' : 'Envoyer le lien'}
          loading={loading}
          className="w-full mb-3"
        />
        <div className="forgot-password__links">
          <Link to="/login">Retour connexion</Link>
          <Button
            type="button"
            label="Accueil"
            className="p-button-text"
            onClick={() => navigate('/')}
          />
        </div>
      </form>
    </div>
  );
};

export default ForgotPassword;
