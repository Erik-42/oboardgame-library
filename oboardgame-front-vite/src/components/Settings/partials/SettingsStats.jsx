import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import './SettingsStats.css';

const SettingsStats = ({
  total = 0,
  owned = 0,
  borrowed = 0,
  wished = 0,
}) => {
  const items = [
    { key: 'total', label: 'Jeux', value: total, icon: 'pi pi-box' },
    { key: 'owned', label: 'Possédés', value: owned, icon: 'pi pi-check-circle' },
    { key: 'borrowed', label: 'Prêtés', value: borrowed, icon: 'pi pi-users' },
    { key: 'wished', label: 'Souhaités', value: wished, icon: 'pi pi-heart' },
  ];

  return (
    <section className="settings-stats" aria-labelledby="settings-stats-title">
      <div className="settings-stats__header">
        <h2 id="settings-stats-title" className="settings-stats__title">
          Ma ludothèque
        </h2>
        <Link to="/library" className="settings-stats__link">
          Voir la bibliothèque
          <i className="pi pi-arrow-right" aria-hidden="true" />
        </Link>
      </div>
      <ul className="settings-stats__list">
        {items.map((item) => (
          <li key={item.key} className="settings-stats__item">
            <span className="settings-stats__icon" aria-hidden="true">
              <i className={item.icon} />
            </span>
            <span className="settings-stats__value">{item.value}</span>
            <span className="settings-stats__label">{item.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
};

SettingsStats.propTypes = {
  total: PropTypes.number,
  owned: PropTypes.number,
  borrowed: PropTypes.number,
  wished: PropTypes.number,
};

export default SettingsStats;
