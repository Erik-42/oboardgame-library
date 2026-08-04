import React, { useState } from 'react';
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import * as api from '../../../services/api';
import './SettingsPasswordForm.css';

const SettingsPasswordForm = () => {
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordRepeat, setNewPasswordRepeat] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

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
    <section
      className="settings-password"
      aria-labelledby="settings-password-title"
    >
      <h2 id="settings-password-title" className="settings-password__title">
        Sécurité
      </h2>
      <p className="settings-password__lead">
        Changez votre mot de passe. Il doit contenir au moins 8 caractères, une
        majuscule, une minuscule et un chiffre.
      </p>

      <form className="settings-password__form" onSubmit={handleSubmit}>
        {error && (
          <Message severity="error" text={error} className="w-full" />
        )}
        {success && (
          <Message severity="success" text={success} className="w-full" />
        )}

        <div className="settings-password__field">
          <label className="settings-password__label" htmlFor="current-password">
            Mot de passe actuel
          </label>
          <Password
            inputId="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full"
            inputClassName="w-full"
            feedback={false}
            toggleMask
            required
            autoComplete="current-password"
          />
        </div>

        <div className="settings-password__field">
          <label
            className="settings-password__label"
            htmlFor="settings-new-password"
          >
            Nouveau mot de passe
          </label>
          <Password
            inputId="settings-new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full"
            inputClassName="w-full"
            toggleMask
            required
            autoComplete="new-password"
            promptLabel="Choisissez un mot de passe"
            weakLabel="Trop faible"
            mediumLabel="Moyen"
            strongLabel="Fort"
          />
        </div>

        <div className="settings-password__field">
          <label
            className="settings-password__label"
            htmlFor="settings-new-password-repeat"
          >
            Confirmation
          </label>
          <Password
            inputId="settings-new-password-repeat"
            value={newPasswordRepeat}
            onChange={(e) => setNewPasswordRepeat(e.target.value)}
            className="w-full"
            inputClassName="w-full"
            feedback={false}
            toggleMask
            required
            autoComplete="new-password"
          />
        </div>

        <div className="settings-password__actions">
          <Button
            type="submit"
            label="Enregistrer le mot de passe"
            icon="pi pi-lock"
            loading={loading}
          />
        </div>
      </form>
    </section>
  );
};

export default SettingsPasswordForm;
