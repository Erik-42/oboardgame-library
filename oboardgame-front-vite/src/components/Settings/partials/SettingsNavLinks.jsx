import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import './SettingsNavLinks.css';

const SettingsNavLinks = ({ links }) => (
  <section className="settings-nav" aria-labelledby="settings-nav-title">
    <h2 id="settings-nav-title" className="settings-nav__title">
      Raccourcis
    </h2>
    <ul className="settings-nav__list">
      {links.map((link) => (
        <li key={link.to} className="settings-nav__item">
          <Link to={link.to} className="settings-nav__link">
            <span className="settings-nav__icon" aria-hidden="true">
              <i className={link.icon} />
            </span>
            <span className="settings-nav__body">
              <span className="settings-nav__label">{link.label}</span>
              {link.description && (
                <span className="settings-nav__desc">{link.description}</span>
              )}
            </span>
            <i className="pi pi-chevron-right settings-nav__chevron" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  </section>
);

SettingsNavLinks.propTypes = {
  links: PropTypes.arrayOf(
    PropTypes.shape({
      to: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      icon: PropTypes.string.isRequired,
      description: PropTypes.string,
    })
  ).isRequired,
};

export default SettingsNavLinks;
