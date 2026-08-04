import React from 'react';
import PropTypes from 'prop-types';
import { Button } from 'primereact/button';
import './LoanCard.css';

const formatDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const LoanCard = ({
  loan,
  onReturn,
  onEdit,
  returning = false,
}) => {
  const game = loan.boardgame || {};
  const cover = game.thumbnail || game.image || '';
  const borrowedLabel = formatDate(loan.borrowed_at);
  const returnLabel = formatDate(loan.return_at);
  const isOverdue = Boolean(loan.isOverdue);

  return (
    <article
      className={`loan-card${isOverdue ? ' loan-card--overdue' : ''}`}
    >
      <div className="loan-card__media">
        {cover ? (
          <img
            className="loan-card__image"
            src={cover}
            alt={game.name || 'Jeu emprunté'}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span className="loan-card__placeholder" aria-hidden="true">
            <i className="pi pi-box" />
          </span>
        )}
      </div>

      <div className="loan-card__body">
        <div className="loan-card__header">
          <h3 className="loan-card__title">{game.name || 'Jeu'}</h3>
          {isOverdue && (
            <span className="loan-card__badge">En retard</span>
          )}
        </div>

        <dl className="loan-card__meta">
          <div className="loan-card__row">
            <dt>Emprunteur</dt>
            <dd>{loan.borrower_name || 'Non renseigné'}</dd>
          </div>
          {borrowedLabel && (
            <div className="loan-card__row">
              <dt>Prêté le</dt>
              <dd>{borrowedLabel}</dd>
            </div>
          )}
          <div className="loan-card__row">
            <dt>Retour prévu</dt>
            <dd>{returnLabel || 'Non défini'}</dd>
          </div>
        </dl>
      </div>

      <div className="loan-card__actions">
        <Button
          type="button"
          label="Marquer rendu"
          icon="pi pi-check"
          className="p-button-sm p-button-success"
          loading={returning}
          onClick={() => onReturn(loan)}
        />
        <Button
          type="button"
          label="Modifier"
          icon="pi pi-pencil"
          className="p-button-sm p-button-outlined"
          onClick={() => onEdit(loan)}
        />
      </div>
    </article>
  );
};

LoanCard.propTypes = {
  loan: PropTypes.shape({
    id: PropTypes.number,
    borrower_name: PropTypes.string,
    borrowed_at: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)]),
    return_at: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)]),
    isOverdue: PropTypes.bool,
    boardgame: PropTypes.shape({
      name: PropTypes.string,
      image: PropTypes.string,
      thumbnail: PropTypes.string,
    }),
  }).isRequired,
  onReturn: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  returning: PropTypes.bool,
};

export default LoanCard;
