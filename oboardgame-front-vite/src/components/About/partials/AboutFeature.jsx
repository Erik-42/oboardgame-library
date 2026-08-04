import React from 'react';
import PropTypes from 'prop-types';
import './AboutFeature.css';

const AboutFeature = ({ icon, label }) => (
  <li className="about-feature">
    <span className="about-feature__icon" aria-hidden="true">
      <i className={icon} />
    </span>
    <span className="about-feature__label">{label}</span>
  </li>
);

AboutFeature.propTypes = {
  icon: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
};

export default AboutFeature;
