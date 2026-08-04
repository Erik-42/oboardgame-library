import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import logo from '../../../assets/img/logos/logo-oboardgame.png';
import './HomeHero.css';

const HomeHero = () => {
  const { logged } = useSelector((state) => state.user);

  return (
    <section className="home-hero" aria-labelledby="home-hero-tagline">
      <div className="home-hero__atmosphere" aria-hidden="true" />
      <div className="home-hero__glow" aria-hidden="true" />

      <div className="home-hero__content">
        <img
          className="home-hero__logo"
          src={logo}
          alt="O'Boardgame Library"
          width={320}
          height={320}
        />

        <p id="home-hero-tagline" className="home-hero__tagline">
          Gérez votre collection, vos prêts et vos notations.
        </p>

        <div className="home-hero__actions">
          <Link to="/boardgames" className="home-hero__cta home-hero__cta--primary">
            Explorer le catalogue
          </Link>
          <Link
            to={logged ? '/library' : '/login'}
            className="home-hero__cta home-hero__cta--ghost"
          >
            {logged ? 'Ma bibliothèque' : 'Se connecter'}
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HomeHero;
