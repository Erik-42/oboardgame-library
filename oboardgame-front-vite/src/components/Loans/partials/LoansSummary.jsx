import React from 'react';
import PropTypes from 'prop-types';
import './LoansSummary.css';

const LoansSummary = ({ active = 0, overdue = 0, available = 0 }) => {
  const items = [
    {
      key: 'active',
      label: 'En cours',
      value: active,
      icon: 'pi pi-send',
    },
    {
      key: 'overdue',
      label: 'En retard',
      value: overdue,
      icon: 'pi pi-exclamation-triangle',
      danger: true,
    },
    {
      key: 'available',
      label: 'Disponibles',
      value: available,
      icon: 'pi pi-box',
    },
  ];

  return (
    <ul className="loans-summary">
      {items.map((item) => (
        <li
          key={item.key}
          className={`loans-summary__item${item.danger && item.value > 0 ? ' loans-summary__item--danger' : ''}`}
        >
          <span className="loans-summary__icon" aria-hidden="true">
            <i className={item.icon} />
          </span>
          <span className="loans-summary__value">{item.value}</span>
          <span className="loans-summary__label">{item.label}</span>
        </li>
      ))}
    </ul>
  );
};

LoansSummary.propTypes = {
  active: PropTypes.number,
  overdue: PropTypes.number,
  available: PropTypes.number,
};

export default LoansSummary;
