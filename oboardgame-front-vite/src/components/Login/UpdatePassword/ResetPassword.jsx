import React, { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import * as api from '../../../services/api';
import './ResetPassword.css';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [passwordRepeat, setPasswordRepeat] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (password !== passwordRepeat) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.resetPasswordWithToken(
        token,
        password,
        passwordRepeat
      );
      setSuccess(data.message || 'Mot de passe modifié.');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Lien invalide ou expiré.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reset-password">
      <form className="reset-password__form" onSubmit={handleSubmit}>
        <h1 className="reset-password__title">Nouveau mot de passe</h1>
        {error && <Message severity="error" text={error} className="w-full mb-3" />}
        {success && (
          <Message severity="success" text={success} className="w-full mb-3" />
        )}
        <label className="reset-password__label" htmlFor="new-password">
          Mot de passe
        </label>
        <Password
          inputId="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full mb-3"
          inputClassName="w-full"
          toggleMask
          feedback
          required
        />
        <label className="reset-password__label" htmlFor="new-password-repeat">
          Confirmation
        </label>
        <Password
          inputId="new-password-repeat"
          value={passwordRepeat}
          onChange={(e) => setPasswordRepeat(e.target.value)}
          className="w-full mb-3"
          inputClassName="w-full"
          toggleMask
          feedback={false}
          required
        />
        <Button
          type="submit"
          label={loading ? 'Enregistrement…' : 'Enregistrer'}
          loading={loading}
          className="w-full mb-3"
        />
        <Link to="/login">Retour connexion</Link>
      </form>
    </div>
  );
};

export default ResetPassword;
