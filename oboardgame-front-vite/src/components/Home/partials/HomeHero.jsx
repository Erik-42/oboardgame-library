import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import logoWebp from '../../../assets/img/logos/logo-oboardgame.webp';
import logoPng from '../../../assets/img/logos/logo-oboardgame.png';
import './HomeHero.css';

const HomeHero = () => {
  const { logged } = useSelector((state) => state.user);

  return (
    <section className="home-hero" aria-labelledby="home-hero-tagline">
      <div className="home-hero__atmosphere" aria-hidden="true" />
      <div className="home-hero__glow" aria-hidden="true" />

      <div className="home-hero__content">
        <picture>
          <source srcSet={logoWebp} type="image/webp" />
          <img
            className="home-hero__logo"
            src={logoPng}
            alt="O'Boardgame Library"
            width={280}
            height={280}
            fetchPriority="high"
            decoding="async"
          />
        </picture>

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
