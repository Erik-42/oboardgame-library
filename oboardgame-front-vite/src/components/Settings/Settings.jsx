import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import * as api from '../../services/api';
import './Settings.css';

const Settings = () => {
  const navigate = useNavigate();
  const { logged, user } = useSelector((state) => state.user);
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordRepeat, setNewPasswordRepeat] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    if (!logged) {
      navigate('/login', { state: { from: { pathname: '/settings' } } });
    }
  }, [logged, navigate]);

  if (!logged) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (newPassword !== newPasswordRepeat) {
      setError('Les nouveaux mots de passe ne correspondent pas.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.changePassword(
        password,
        newPassword,
        newPasswordRepeat
      );
      setSuccess(data.message || 'Mot de passe modifié.');
      setPassword('');
      setNewPassword('');
      setNewPasswordRepeat('');
    } catch (err) {
      setError(err.response?.data?.message || 'Échec du changement.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="settings">
      <form className="settings__form" onSubmit={handleSubmit}>
        <h1 className="settings__title">Paramètres</h1>
        <p className="settings__user">Connecté : {user?.pseudo} ({user?.email})</p>
        {error && <Message severity="error" text={error} className="w-full mb-3" />}
        {success && (
          <Message severity="success" text={success} className="w-full mb-3" />
        )}
        <h2 className="settings__subtitle">Changer le mot de passe</h2>
        <label className="settings__label" htmlFor="current-password">
          Mot de passe actuel
        </label>
        <Password
          inputId="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full mb-3"
          inputClassName="w-full"
          feedback={false}
          toggleMask
          required
        />
        <label className="settings__label" htmlFor="settings-new-password">
          Nouveau mot de passe
        </label>
        <Password
          inputId="settings-new-password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full mb-3"
          inputClassName="w-full"
          toggleMask
          required
        />
        <label className="settings__label" htmlFor="settings-new-password-repeat">
          Confirmation
        </label>
        <Password
          inputId="settings-new-password-repeat"
          value={newPasswordRepeat}
          onChange={(e) => setNewPasswordRepeat(e.target.value)}
          className="w-full mb-3"
          inputClassName="w-full"
          feedback={false}
          toggleMask
          required
        />
        <Button type="submit" label="Enregistrer" loading={loading} className="w-full" />
      </form>
    </div>
  );
};

export default Settings;
