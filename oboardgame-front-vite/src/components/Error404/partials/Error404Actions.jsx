import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import './Error404Actions.css';

const Error404Actions = ({ onHome, onBack }) => (
  <div className="error404-actions">
    <button type="button" className="error404-actions__cta error404-actions__cta--primary" onClick={onHome}>
      Retour à l&apos;accueil
    </button>
    <button type="button" className="error404-actions__cta error404-actions__cta--ghost" onClick={onBack}>
      Case précédente
    </button>
    <Link to="/library" className="error404-actions__cta error404-actions__cta--ghost">
      Ma bibliothèque
    </Link>
  </div>
);

Error404Actions.propTypes = {
  onHome: PropTypes.func.isRequired,
  onBack: PropTypes.func.isRequired,
};

export default Error404Actions;
