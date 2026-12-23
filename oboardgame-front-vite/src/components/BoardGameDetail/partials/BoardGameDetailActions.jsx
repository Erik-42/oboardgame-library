import React from 'react';
import PropTypes from 'prop-types';
import { Button } from 'primereact/button';
import './BoardGameDetailActions.css';

const BoardGameDetailActions = ({
  logged = false,
  inLibrary = false,
  adding = false,
  wishing = false,
  onAdd,
  onAddToWishlist,
  onBack,
  bggUrl = null,
}) => (
  <div className="boardgame-detail-actions">
    <Button
      type="button"
      label="Retour"
      icon="pi pi-arrow-left"
      className="p-button-text"
      onClick={onBack}
    />
    <div className="boardgame-detail-actions__primary">
      {bggUrl && (
        <a
          className="boardgame-detail-actions__bgg"
          href={bggUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          BoardGameGeek
          <i className="pi pi-external-link" aria-hidden="true" />
        </a>
      )}
      {logged && !inLibrary && (
        <>
          <Button
            type="button"
            label="Ajouter"
            icon="pi pi-plus"
            className="p-button-success"
            loading={adding}
            onClick={onAdd}
          />
          <Button
            type="button"
            label="Wishlist"
            icon="pi pi-heart"
            className="p-button-help"
            loading={wishing}
            onClick={onAddToWishlist}
          />
        </>
      )}
      {logged && inLibrary && (
        <span className="boardgame-detail-actions__owned">
          <i className="pi pi-check-circle" aria-hidden="true" />
          Déjà dans votre bibliothèque
        </span>
      )}
      {!logged && (
        <Button
          type="button"
          label="Se connecter"
          icon="pi pi-sign-in"
          className="p-button-outlined"
          onClick={onAdd}
        />
      )}
    </div>
  </div>
);

BoardGameDetailActions.propTypes = {
  logged: PropTypes.bool,
  inLibrary: PropTypes.bool,
  adding: PropTypes.bool,
  wishing: PropTypes.bool,
  onAdd: PropTypes.func.isRequired,
  onAddToWishlist: PropTypes.func,
  onBack: PropTypes.func.isRequired,
  bggUrl: PropTypes.string,
};

export default BoardGameDetailActions;
