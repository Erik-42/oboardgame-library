import React from 'react';
import PropTypes from 'prop-types';
import { Button } from 'primereact/button';
import './LoansEmpty.css';

const LoansEmpty = ({ onCreate, canCreate = true }) => (
  <div className="loans-empty">
    <i className="pi pi-users loans-empty__icon" aria-hidden="true" />
    <h2 className="loans-empty__title">Aucun prêt en cours</h2>
    <p className="loans-empty__lead">
      {canCreate
        ? 'Prêtez un jeu de votre collection et gardez la trace de qui l’a emporté.'
        : 'Ajoutez d’abord des jeux « possédés » dans votre bibliothèque pour pouvoir les prêter.'}
    </p>
    {canCreate && (
      <Button
        type="button"
        label="Créer un prêt"
        icon="pi pi-plus"
        onClick={onCreate}
      />
    )}
  </div>
);

LoansEmpty.propTypes = {
  onCreate: PropTypes.func.isRequired,
  canCreate: PropTypes.bool,
};

export default LoansEmpty;
