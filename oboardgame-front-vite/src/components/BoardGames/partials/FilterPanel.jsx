import React from 'react';
import PropTypes from 'prop-types';
import { Dropdown } from 'primereact/dropdown';
import './FilterPanel.css';

const typeOptions = [
  { label: 'Tous les types', value: null },
  { label: 'Dés', value: 'Dés' },
  { label: 'Cartes', value: 'Cartes' },
  { label: 'Plateau', value: 'Plateau' },
];

const playersOptions = [
  { label: 'Tous', value: null },
  { label: '1 joueur', value: '1' },
  { label: '2 joueurs', value: '2' },
  { label: '3-4 joueurs', value: '3-4' },
  { label: '5+ joueurs', value: '5+' },
];

const durationOptions = [
  { label: 'Toutes durées', value: null },
  { label: '≤ 30 min', value: '30' },
  { label: '30–60 min', value: '30-60' },
  { label: '1–2 h', value: '60-120' },
  { label: '≥ 2 h', value: '120+' },
];

const FilterPanel = ({ filters, onChange }) => {
  const update = (key, value) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <aside className="filter-panel">
      <h2 className="filter-panel__title">Filtres</h2>

      <div className="filter-panel__field">
        <label className="filter-panel__label" htmlFor="filter-type">
          Type
        </label>
        <Dropdown
          inputId="filter-type"
          value={filters.type}
          options={typeOptions}
          onChange={(e) => update('type', e.value)}
          className="filter-panel__dropdown w-full"
        />
      </div>

      <div className="filter-panel__field">
        <label className="filter-panel__label" htmlFor="filter-players">
          Joueurs
        </label>
        <Dropdown
          inputId="filter-players"
          value={filters.players}
          options={playersOptions}
          onChange={(e) => update('players', e.value)}
          className="filter-panel__dropdown w-full"
        />
      </div>

      <div className="filter-panel__field">
        <label className="filter-panel__label" htmlFor="filter-duration">
          Durée
        </label>
        <Dropdown
          inputId="filter-duration"
          value={filters.duration}
          options={durationOptions}
          onChange={(e) => update('duration', e.value)}
          className="filter-panel__dropdown w-full"
        />
      </div>
    </aside>
  );
};

FilterPanel.propTypes = {
  filters: PropTypes.shape({
    type: PropTypes.string,
    players: PropTypes.string,
    duration: PropTypes.string,
  }).isRequired,
  onChange: PropTypes.func.isRequired,
};

export default FilterPanel;
