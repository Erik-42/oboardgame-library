import React from 'react';
import PropTypes from 'prop-types';
import { Button } from 'primereact/button';
import SearchField from '../SearchField/SearchField';
import './SearchBar.css';

const SearchBar = ({
  id = 'search-bar-input',
  value,
  onChange,
  onSubmit,
  placeholder = 'Rechercher…',
  submitLabel = 'Rechercher',
  loading = false,
  secondaryAction = null,
}) => (
  <form className="search-bar" onSubmit={onSubmit}>
    <SearchField
      id={id}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="search-bar__field"
      withIcon
    />
    <div className="search-bar__actions">
      <Button
        type="submit"
        label={submitLabel}
        icon="pi pi-search"
        loading={loading}
        className="search-bar__submit"
      />
      {secondaryAction}
    </div>
  </form>
);

SearchBar.propTypes = {
  id: PropTypes.string,
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  submitLabel: PropTypes.string,
  loading: PropTypes.bool,
  secondaryAction: PropTypes.node,
};

export default SearchBar;
