import React from 'react';
import PropTypes from 'prop-types';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import './BoardGameDetailStatus.css';

const STATUS_OPTIONS = [
  { label: 'Possédé', value: 'possédé' },
  { label: 'Souhaité', value: 'souhaité' },
  { label: 'Emprunté', value: 'emprunté' },
  { label: 'Joué', value: 'joué' },
];

const BoardGameDetailStatus = ({
  logged = false,
  libraryEntry = null,
  statusDraft = 'possédé',
  borrowerDraft = '',
  saving = false,
  onStatusChange,
  onBorrowerChange,
  onSave,
  onAdd,
  adding = false,
}) => {
  if (!logged) {
    return (
      <section
        className="boardgame-detail-status"
        aria-labelledby="boardgame-status-title"
      >
        <h2 id="boardgame-status-title" className="boardgame-detail-status__title">
          Statut
        </h2>
        <p className="boardgame-detail-status__lead">
          Connectez-vous pour suivre ce jeu dans votre bibliothèque.
        </p>
      </section>
    );
  }

  if (!libraryEntry) {
    return (
      <section
        className="boardgame-detail-status"
        aria-labelledby="boardgame-status-title"
      >
        <h2 id="boardgame-status-title" className="boardgame-detail-status__title">
          Statut
        </h2>
        <p className="boardgame-detail-status__lead">
          Ce jeu n’est pas encore dans votre bibliothèque.
        </p>
        <Button
          type="button"
          label="Ajouter à ma collection"
          icon="pi pi-plus"
          className="p-button-success"
          loading={adding}
          onClick={onAdd}
        />
      </section>
    );
  }

  return (
    <section
      className="boardgame-detail-status"
      aria-labelledby="boardgame-status-title"
    >
      <div className="boardgame-detail-status__header">
        <h2 id="boardgame-status-title" className="boardgame-detail-status__title">
          Statut
        </h2>
        <span
          className={`boardgame-detail-status__badge boardgame-detail-status__badge--${libraryEntry.status || 'possédé'}`}
        >
          {libraryEntry.status || 'possédé'}
        </span>
      </div>

      <div className="boardgame-detail-status__field">
        <label className="boardgame-detail-status__label" htmlFor="detail-status">
          Dans votre ludothèque
        </label>
        <Dropdown
          inputId="detail-status"
          value={statusDraft}
          options={STATUS_OPTIONS}
          onChange={(e) => onStatusChange(e.value)}
          className="w-full"
          disabled={saving}
        />
      </div>

      {statusDraft === 'emprunté' && (
        <div className="boardgame-detail-status__field">
          <label
            className="boardgame-detail-status__label"
            htmlFor="detail-borrower"
          >
            Emprunteur
          </label>
          <InputText
            id="detail-borrower"
            value={borrowerDraft}
            onChange={(e) => onBorrowerChange(e.target.value)}
            className="w-full"
            placeholder="Nom de l’emprunteur"
            disabled={saving}
          />
        </div>
      )}

      {libraryEntry.status === 'emprunté' && libraryEntry.borrower_name && (
        <p className="boardgame-detail-status__loan">
          Actuellement prêté à <strong>{libraryEntry.borrower_name}</strong>
          {libraryEntry.return_at
            ? ` · retour prévu le ${new Date(libraryEntry.return_at).toLocaleDateString('fr-FR')}`
            : ''}
        </p>
      )}

      <div className="boardgame-detail-status__actions">
        <Button
          type="button"
          label="Enregistrer le statut"
          icon="pi pi-save"
          loading={saving}
          onClick={onSave}
        />
      </div>
    </section>
  );
};

BoardGameDetailStatus.propTypes = {
  logged: PropTypes.bool,
  libraryEntry: PropTypes.shape({
    id: PropTypes.number,
    status: PropTypes.string,
    borrower_name: PropTypes.string,
    return_at: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)]),
  }),
  statusDraft: PropTypes.string,
  borrowerDraft: PropTypes.string,
  saving: PropTypes.bool,
  onStatusChange: PropTypes.func,
  onBorrowerChange: PropTypes.func,
  onSave: PropTypes.func,
  onAdd: PropTypes.func,
  adding: PropTypes.bool,
};

export default BoardGameDetailStatus;
