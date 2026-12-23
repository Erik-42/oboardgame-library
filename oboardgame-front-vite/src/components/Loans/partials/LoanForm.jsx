import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { Calendar } from 'primereact/calendar';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import './LoanForm.css';
import {
  formatDateInput,
  isReturnBeforeLoan,
  startOfLocalDay,
  toDateOrNull,
} from '../loanUtils';

const LoanForm = ({
  mode = 'create',
  games = [],
  initialLoan = null,
  onSubmit,
  onCancel,
  loading = false,
}) => {
  const [libraryEntryId, setLibraryEntryId] = useState(null);
  const [borrowerName, setBorrowerName] = useState('');
  const [borrowedAt, setBorrowedAt] = useState(new Date());
  const [returnAt, setReturnAt] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (mode === 'edit' && initialLoan) {
      setLibraryEntryId(initialLoan.id);
      setBorrowerName(initialLoan.borrower_name || '');
      setBorrowedAt(toDateOrNull(initialLoan.borrowed_at) || new Date());
      setReturnAt(toDateOrNull(initialLoan.return_at));
    } else {
      setLibraryEntryId(null);
      setBorrowerName('');
      setBorrowedAt(new Date());
      setReturnAt(null);
    }
    setError(null);
  }, [mode, initialLoan]);

  const gameOptions = games.map((entry) => ({
    label: entry.boardgame?.name || `Jeu #${entry.id}`,
    value: entry.id,
  }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (mode === 'create' && !libraryEntryId) {
      setError('Choisissez un jeu à prêter.');
      return;
    }
    if (!borrowerName.trim()) {
      setError("Indiquez le nom de l'emprunteur.");
      return;
    }
    if (isReturnBeforeLoan(returnAt, borrowedAt)) {
      setError('La date de retour ne peut pas précéder la date du prêt.');
      return;
    }

    try {
      await onSubmit({
        id: mode === 'edit' ? initialLoan.id : libraryEntryId,
        borrower_name: borrowerName.trim(),
        borrowed_at: formatDateInput(borrowedAt) || formatDateInput(new Date()),
        return_at: formatDateInput(returnAt),
      });
    } catch (err) {
      setError(
        err?.message ||
          err?.payload?.message ||
          'Impossible d’enregistrer le prêt.'
      );
    }
  };

  return (
    <form className="loan-form" onSubmit={handleSubmit}>
      <h2 className="loan-form__title">
        {mode === 'edit' ? 'Modifier le prêt' : 'Nouveau prêt'}
      </h2>
      <p className="loan-form__lead">
        {mode === 'edit'
          ? 'Mettez à jour l’emprunteur ou les dates de ce prêt.'
          : 'Sélectionnez un jeu disponible et notez à qui il part.'}
      </p>

      {error && <Message severity="error" text={error} className="w-full" />}

      {mode === 'create' ? (
        <div className="loan-form__field">
          <label className="loan-form__label" htmlFor="loan-game">
            Jeu
          </label>
          <Dropdown
            inputId="loan-game"
            value={libraryEntryId}
            options={gameOptions}
            onChange={(e) => setLibraryEntryId(e.value)}
            placeholder={
              gameOptions.length
                ? 'Choisir un jeu'
                : 'Aucun jeu disponible à prêter'
            }
            className="w-full"
            disabled={!gameOptions.length || loading}
            filter
          />
        </div>
      ) : (
        <p className="loan-form__game-name">
          {initialLoan?.boardgame?.name || 'Jeu'}
        </p>
      )}

      <div className="loan-form__field">
        <label className="loan-form__label" htmlFor="loan-borrower">
          Emprunteur
        </label>
        <InputText
          id="loan-borrower"
          value={borrowerName}
          onChange={(e) => setBorrowerName(e.target.value)}
          className="w-full"
          placeholder="Ex. Alice"
          disabled={loading}
          required
        />
      </div>

      <div className="loan-form__dates">
        <div className="loan-form__field">
          <label className="loan-form__label" htmlFor="loan-borrowed-at">
            Date du prêt
          </label>
          <Calendar
            inputId="loan-borrowed-at"
            value={borrowedAt}
            onChange={(e) => setBorrowedAt(e.value)}
            dateFormat="dd/mm/yy"
            showIcon
            className="w-full"
            disabled={loading}
          />
        </div>
        <div className="loan-form__field">
          <label className="loan-form__label" htmlFor="loan-return-at">
            Retour prévu
          </label>
          <Calendar
            inputId="loan-return-at"
            value={returnAt}
            onChange={(e) => setReturnAt(e.value)}
            dateFormat="dd/mm/yy"
            showIcon
            className="w-full"
            disabled={loading}
            minDate={startOfLocalDay(borrowedAt) || undefined}
            placeholder="Optionnel"
          />
        </div>
      </div>

      <div className="loan-form__actions">
        <Button
          type="button"
          label="Annuler"
          className="p-button-text"
          onClick={onCancel}
          disabled={loading}
        />
        <Button
          type="submit"
          label={mode === 'edit' ? 'Enregistrer' : 'Créer le prêt'}
          icon="pi pi-check"
          loading={loading}
          disabled={mode === 'create' && !gameOptions.length}
        />
      </div>
    </form>
  );
};

LoanForm.propTypes = {
  mode: PropTypes.oneOf(['create', 'edit']),
  games: PropTypes.arrayOf(PropTypes.object),
  initialLoan: PropTypes.object,
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  loading: PropTypes.bool,
};

export default LoanForm;
