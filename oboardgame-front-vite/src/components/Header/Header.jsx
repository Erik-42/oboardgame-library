import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Button } from 'primereact/button';
import { Sidebar } from 'primereact/sidebar';
import { logoutUser } from '../../actions/user_actions';
import logoWebp from '../../assets/img/logos/logo-oboardgame-sm.webp';
import logoPng from '../../assets/img/logos/logo-oboardgame-sm.png';
import './Header.css';

const Header = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { logged, user } = useSelector((state) => state.user);
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 992);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 992);
      if (window.innerWidth >= 992) {
        setSidebarVisible(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleLogin = () => {
    navigate('/login');
    setSidebarVisible(false);
  };

  const handleLogout = () => {
    dispatch(logoutUser())
      .unwrap()
      .finally(() => {
        navigate('/');
        setSidebarVisible(false);
      });
  };

  const navigateTo = (path) => {
    navigate(path);
    setSidebarVisible(false);
  };

  const navItems = [
    { label: 'Accueil', icon: 'pi pi-home', path: '/' },
    { label: 'Catalogue', icon: 'pi pi-th-large', path: '/boardgames' },
    { label: 'Bibliothèque', icon: 'pi pi-book', path: '/library' },
    { label: 'Prêts', icon: 'pi pi-users', path: '/prets' },
    { label: 'Aléatoire', icon: 'pi pi-replay', path: '/random' },
    { label: 'Rechercher', icon: 'pi pi-search', path: '/search' },
    { label: 'Paramètres', icon: 'pi pi-cog', path: '/settings' },
    { label: 'À propos', icon: 'pi pi-info-circle', path: '/about' },
    { label: 'Contact', icon: 'pi pi-envelope', path: '/contact' },
  ];

  const displayName = user?.pseudo || 'Invité';

  return (
    <header className="header">
      <div className="header__bar">
        <div className="header__brand-group">
          <Button
            icon="pi pi-bars"
            className="p-button-text p-button-rounded p-button-lg mr-2"
            onClick={() => setSidebarVisible(true)}
            aria-label="Ouvrir le menu"
          />
          <Link to="/" className="header__brand">
            <picture>
              <source srcSet={logoWebp} type="image/webp" />
              <img
                className="header__brand-logo"
                src={logoPng}
                alt="O'Boardgame Library"
                width={40}
                height={40}
                decoding="async"
              />
            </picture>
            <span className="header__brand-title">
              <span className="header__brand-mark">O'</span>
              Boardgame
            </span>
          </Link>
        </div>

        <div className="header__actions">
          {!isMobile && (
            <>
              <span className="header__greeting">Bonjour, {displayName}</span>
              {logged ? (
                <Button
                  label="Déconnexion"
                  className="p-button-text p-button-lg"
                  onClick={handleLogout}
                />
              ) : (
                <Button
                  label="Connexion"
                  className="p-button-text p-button-lg"
                  onClick={handleLogin}
                />
              )}
            </>
          )}
        </div>
      </div>

      <Sidebar
        visible={sidebarVisible}
        onHide={() => setSidebarVisible(false)}
        className="w-15rem"
      >
        <div className="header__sidebar-body">
          <div>
            <h2 className="header__sidebar-title">Menu</h2>
            <nav className="header__nav">
              {navItems.map((item) => (
                <Button
                  key={item.path}
                  label={item.label}
                  icon={item.icon}
                  className="p-button-text p-button-lg header__nav-item"
                  onClick={() => navigateTo(item.path)}
                />
              ))}
            </nav>
          </div>

          <div className="header__sidebar-footer">
            <div className="header__sidebar-user">
              {logged ? displayName : 'Mode invité'}
            </div>
            {logged ? (
              <Button
                label="Se déconnecter"
                icon="pi pi-sign-out"
                className="w-full"
                onClick={handleLogout}
              />
            ) : (
              <Button
                label="Se connecter"
                icon="pi pi-user"
                className="w-full"
                onClick={handleLogin}
              />
            )}
          </div>
        </div>
      </Sidebar>
    </header>
  );
};

export default Header;
