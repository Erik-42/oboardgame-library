import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { deleteAccountUser, logoutUser } from '../../actions/user_actions';
import { fetchLibrary } from '../../actions/library_actions';
import SettingsProfile from './partials/SettingsProfile';
import SettingsStats from './partials/SettingsStats';
import SettingsPasswordForm from './partials/SettingsPasswordForm';
import SettingsNavLinks from './partials/SettingsNavLinks';
import SettingsDangerZone from './partials/SettingsDangerZone';
import './Settings.css';

const SHORTCUT_LINKS = [
  {
    to: '/library',
    label: 'Ma bibliothèque',
    icon: 'pi pi-book',
    description: 'Gérer collection et notations',
  },
  {
    to: '/prets',
    label: 'Prêts',
    icon: 'pi pi-users',
    description: 'Suivre les jeux prêtés et leurs retours',
  },
  {
    to: '/boardgames',
    label: 'Catalogue',
    icon: 'pi pi-th-large',
    description: 'Découvrir et ajouter des jeux',
  },
  {
    to: '/contact',
    label: 'Contact',
    icon: 'pi pi-send',
    description: 'Une question ou un retour ?',
  },
];

const Settings = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { logged, user } = useSelector((state) => state.user);
  const games = useSelector((state) => state.library.games || []);
  const [logoutLoading, setLogoutLoading] = useState(false);

  useEffect(() => {
    if (!logged) {
      navigate('/login', { state: { from: { pathname: '/settings' } } });
      return;
    }
    dispatch(fetchLibrary());
  }, [logged, navigate, dispatch]);

  const stats = useMemo(() => {
    const owned = games.filter((g) => g.status === 'possédé').length;
    const borrowed = games.filter((g) => g.status === 'emprunté').length;
    const wished = games.filter((g) => g.status === 'souhaité').length;
    return {
      total: games.length,
      owned,
      borrowed,
      wished,
    };
  }, [games]);

  if (!logged) return null;

  const handleLogout = () => {
    setLogoutLoading(true);
    dispatch(logoutUser())
      .unwrap()
      .then(() => navigate('/'))
      .finally(() => setLogoutLoading(false));
  };

  const handleDeleteAccount = async () => {
    await dispatch(deleteAccountUser()).unwrap();
    navigate('/');
  };

  return (
    <div className="settings">
      <header className="settings__intro">
        <p className="settings__eyebrow">Compte</p>
        <h1 className="settings__title">Paramètres</h1>
        <p className="settings__lead">
          Gérez votre profil, la sécurité de votre compte et les accès rapides à
          votre ludothèque.
        </p>
      </header>

      <div className="settings__sections">
        <SettingsProfile
          user={user}
          onLogout={handleLogout}
          logoutLoading={logoutLoading}
        />
        <SettingsStats
          total={stats.total}
          owned={stats.owned}
          borrowed={stats.borrowed}
          wished={stats.wished}
        />
        <SettingsPasswordForm />
        <SettingsNavLinks links={SHORTCUT_LINKS} />
        <SettingsDangerZone onDeleteAccount={handleDeleteAccount} />
      </div>
    </div>
  );
};

export default Settings;
