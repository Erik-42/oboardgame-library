import React from 'react';
import PropTypes from 'prop-types';
import { Button } from 'primereact/button';
import './SettingsProfile.css';

const formatMemberSince = (dateValue) => {
  if (!dateValue) return null;
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const getInitials = (pseudo = '', email = '') => {
  const source = (pseudo || email || '?').trim();
  const parts = source.split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
};

const SettingsProfile = ({ user = null, onLogout, logoutLoading = false }) => {
  const memberSince = formatMemberSince(user?.created_at);
  const initials = getInitials(user?.pseudo, user?.email);

  return (
    <section className="settings-profile" aria-labelledby="settings-profile-title">
      <div className="settings-profile__identity">
        <span className="settings-profile__avatar" aria-hidden="true">
          {initials}
        </span>
        <div className="settings-profile__meta">
          <h2 id="settings-profile-title" className="settings-profile__name">
            {user?.pseudo || 'Joueur'}
          </h2>
          <p className="settings-profile__email">{user?.email}</p>
          {memberSince && (
            <p className="settings-profile__since">
              Membre depuis {memberSince}
            </p>
          )}
        </div>
      </div>
      <Button
        type="button"
        label="Se déconnecter"
        icon="pi pi-sign-out"
        className="p-button-outlined settings-profile__logout"
        loading={logoutLoading}
        onClick={onLogout}
      />
    </section>
  );
};

SettingsProfile.propTypes = {
  user: PropTypes.shape({
    pseudo: PropTypes.string,
    email: PropTypes.string,
    created_at: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)]),
  }),
  onLogout: PropTypes.func.isRequired,
  logoutLoading: PropTypes.bool,
};

export default SettingsProfile;
