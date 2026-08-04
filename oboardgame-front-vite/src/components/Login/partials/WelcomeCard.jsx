import React from 'react';
import { Card } from 'primereact/card';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';

const WelcomeCard = ({ className = '' }) => {
  const navigate = useNavigate();

  return (
    <Card
      title="O'Boardgame Library"
      className={className}
      onClick={() => navigate('/')}
      style={{ cursor: 'pointer' }}
    >
      <p style={{ color: 'var(--color-text-secondary)', marginTop: 0 }}>
        Collection, prêts et notations — tout pour piloter votre ludothèque.
      </p>
      <ul className="info-list">
        <li>
          <i className="pi pi-check-circle" aria-hidden="true" style={{ color: 'var(--color-primary)' }} />
          <span>Suivez votre collection et vos emprunts.</span>
        </li>
        <li>
          <i className="pi pi-check-circle" aria-hidden="true" style={{ color: 'var(--color-secondary)' }} />
          <span>Explorez le catalogue de jeux de société.</span>
        </li>
        <li>
          <i className="pi pi-check-circle" aria-hidden="true" style={{ color: 'var(--color-accent)' }} />
          <span>Conservez vos notes et impressions sur chaque titre.</span>
        </li>
      </ul>
    </Card>
  );
};

WelcomeCard.propTypes = {
  className: PropTypes.string,
};

export default WelcomeCard;
