import React from 'react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import './HomePillar.css';

const HomePillar = ({ title, description, linkTo, icon, variant = 'gold' }) => (
  <Link to={linkTo} className={`home-pillar home-pillar--${variant}`}>
    <span className={`home-pillar__icon home-pillar__icon--${variant}`} aria-hidden="true">
      <i className={icon} />
    </span>
    <h3 className="home-pillar__title">{title}</h3>
    <p className="home-pillar__description">{description}</p>
  </Link>
);

HomePillar.propTypes = {
  title: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
  linkTo: PropTypes.string.isRequired,
  icon: PropTypes.string.isRequired,
  variant: PropTypes.oneOf(['gold', 'teal', 'purple']),
};

export default HomePillar;
