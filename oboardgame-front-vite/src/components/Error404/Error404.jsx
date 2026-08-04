import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../../assets/img/logos/logo-oboardgame-sm.png';
import Error404Actions from './partials/Error404Actions.jsx';
import './Error404.css';

const Error404 = () => {
  const navigate = useNavigate();

  return (
    <div className="error404">
      <div className="error404__atmosphere" aria-hidden="true" />
      <div className="error404__glow" aria-hidden="true" />

      <div className="error404__content">
        <p className="error404__code" aria-hidden="true">
          404
        </p>

        <img
          className="error404__logo"
          src={logo}
          alt="O'Boardgame Library"
          width={220}
          height={220}
        />

        <p className="error404__brand">
          <span className="error404__brand-mark">O&apos;</span>
          Boardgame Library
        </p>

        <h1 className="error404__title">Case introuvable</h1>

        <p className="error404__lead">
          Cette page a été prêtée… et jamais rendue. Même un dé à 20 faces
          n&apos;aurait pas tiré cette URL.
        </p>

        <Error404Actions
          onHome={() => navigate('/')}
          onBack={() => navigate(-1)}
        />

        <p className="error404__aside">
          Astuce de table : vérifiez le lien, ou repartez explorer le{' '}
          <Link to="/boardgames" className="error404__aside-link">
            catalogue
          </Link>
          .
        </p>
      </div>
    </div>
  );
};

export default Error404;
