import React from 'react';
import PropTypes from 'prop-types';
import { InputText } from 'primereact/inputtext';
import './SearchField.css';

const SearchField = ({
  id,
  label = null,
  value,
  onChange,
  placeholder = '',
  withIcon = true,
  className = '',
  inputClassName = '',
  disabled = false,
}) => (
  <div className={`search-field${className ? ` ${className}` : ''}`}>
    {label ? (
      <label className="search-field__label" htmlFor={id}>
        {label}
      </label>
    ) : null}
    <div
      className={`search-field__control${withIcon ? ' search-field__control--icon' : ''}`}
    >
      {withIcon ? (
        <i className="pi pi-search search-field__icon" aria-hidden="true" />
      ) : null}
      <InputText
        id={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className={`search-field__input${inputClassName ? ` ${inputClassName}` : ''}`}
      />
    </div>
  </div>
);

SearchField.propTypes = {
  id: PropTypes.string,
  label: PropTypes.string,
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  withIcon: PropTypes.bool,
  className: PropTypes.string,
  inputClassName: PropTypes.string,
  disabled: PropTypes.bool,
};

export default SearchField;
