import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Message } from 'primereact/message';
import { confirmDialog } from 'primereact/confirmdialog';
import {
  fetchLibrary,
  updateGameInLibrary,
} from '../../actions/library_actions';
import SearchField from '../SearchField/SearchField';
import LoansSummary from './partials/LoansSummary';
import LoanCard from './partials/LoanCard';
import LoanForm from './partials/LoanForm';
import LoansEmpty from './partials/LoansEmpty';
import './Loans.css';

const isOverdueLoan = (loan) => {
  if (!loan?.return_at) return false;
  const returnDate = new Date(loan.return_at);
  if (Number.isNaN(returnDate.getTime())) return false;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  return returnDate < startOfToday;
};

const Loans = () => {
  const dispatch = useDispatch();
  const { games, loading, error } = useSelector((state) => state.library);
  const [search, setSearch] = useState('');
  const [dialogMode, setDialogMode] = useState(null);
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [returningId, setReturningId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    dispatch(fetchLibrary());
  }, [dispatch]);

  const availableGames = useMemo(
    () =>
      (games || []).filter(
        (entry) => entry.status === 'possédé' || entry.status === 'joué'
      ),
    [games]
  );

  const allActiveLoans = useMemo(
    () =>
      (games || [])
        .filter((entry) => entry.status === 'emprunté')
        .map((entry) => ({
          ...entry,
          isOverdue: isOverdueLoan(entry),
        })),
    [games]
  );

  const activeLoans = useMemo(() => {
    const query = search.trim().toLowerCase();
    return allActiveLoans
      .filter((entry) => {
        if (!query) return true;
        const name = entry.boardgame?.name?.toLowerCase() || '';
        const borrower = entry.borrower_name?.toLowerCase() || '';
        return name.includes(query) || borrower.includes(query);
      })
      .sort((a, b) => {
        if (a.isOverdue !== b.isOverdue) return a.isOverdue ? -1 : 1;
        const dateA = a.return_at ? new Date(a.return_at).getTime() : Infinity;
        const dateB = b.return_at ? new Date(b.return_at).getTime() : Infinity;
        return dateA - dateB;
      });
  }, [allActiveLoans, search]);

  const overdueCount = useMemo(
    () => allActiveLoans.filter((loan) => loan.isOverdue).length,
    [allActiveLoans]
  );

  const openCreate = () => {
    setSelectedLoan(null);
    setDialogMode('create');
    setFeedback(null);
  };

  const openEdit = (loan) => {
    setSelectedLoan(loan);
    setDialogMode('edit');
    setFeedback(null);
  };

  const closeDialog = () => {
    if (formLoading) return;
    setDialogMode(null);
    setSelectedLoan(null);
  };

  const handleSubmitLoan = async ({ id, borrower_name, borrowed_at, return_at }) => {
    setFormLoading(true);
    setFeedback(null);
    try {
      await dispatch(
        updateGameInLibrary({
          id,
          status: 'emprunté',
          borrower_name,
          borrowed_at,
          return_at,
        })
      ).unwrap();
      await dispatch(fetchLibrary());
      setDialogMode(null);
      setSelectedLoan(null);
      setFeedback({
        severity: 'success',
        text:
          dialogMode === 'edit'
            ? 'Prêt mis à jour.'
            : 'Prêt créé — le jeu est maintenant marqué comme emprunté.',
      });
    } finally {
      setFormLoading(false);
    }
  };

  const handleReturn = (loan) => {
    confirmDialog({
      message: `Confirmer le retour de « ${loan.boardgame?.name || 'ce jeu'} » par ${loan.borrower_name || 'l’emprunteur'} ?`,
      header: 'Retour de prêt',
      icon: 'pi pi-check-circle',
      acceptLabel: 'Oui, rendu',
      rejectLabel: 'Annuler',
      acceptClassName: 'p-button-success',
      accept: async () => {
        setReturningId(loan.id);
        setFeedback(null);
        try {
          await dispatch(
            updateGameInLibrary({
              id: loan.id,
              status: 'possédé',
            })
          ).unwrap();
          await dispatch(fetchLibrary());
          setFeedback({
            severity: 'success',
            text: 'Jeu remis en collection — prêt clôturé.',
          });
        } catch (err) {
          setFeedback({
            severity: 'error',
            text:
              err?.message ||
              err?.payload?.message ||
              'Impossible de clôturer le prêt.',
          });
        } finally {
          setReturningId(null);
        }
      },
    });
  };

  return (
    <div className="loans">
      <header className="loans__intro">
        <p className="loans__eyebrow">Ludothèque</p>
        <div className="loans__heading">
          <div>
            <h1 className="loans__title">Prêts</h1>
            <p className="loans__lead">
              Suivez les boîtes parties chez des amis, les dates de retour et
              marquez un jeu comme rendu en un clic.
            </p>
          </div>
          <Button
            type="button"
            label="Nouveau prêt"
            icon="pi pi-plus"
            onClick={openCreate}
            disabled={!availableGames.length}
          />
        </div>
      </header>

      <LoansSummary
        active={allActiveLoans.length}
        overdue={overdueCount}
        available={availableGames.length}
      />

      <div className="loans__toolbar">
        <SearchField
          id="loans-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher un jeu ou un emprunteur"
          className="loans__search"
        />
        <Link to="/library" className="loans__library-link">
          Voir la bibliothèque
          <i className="pi pi-arrow-right" aria-hidden="true" />
        </Link>
      </div>

      {feedback && (
        <Message
          className="w-full mb-3"
          severity={feedback.severity}
          text={feedback.text}
        />
      )}

      {error && (
        <Message className="w-full mb-3" severity="error" text={error} />
      )}

      {loading && !games?.length ? (
        <div className="loans__loading">
          <ProgressSpinner />
        </div>
      ) : activeLoans.length === 0 ? (
        <LoansEmpty
          onCreate={openCreate}
          canCreate={availableGames.length > 0}
        />
      ) : (
        <ul className="loans__list">
          {activeLoans.map((loan) => (
            <li key={loan.id} className="loans__item">
              <LoanCard
                loan={loan}
                onReturn={handleReturn}
                onEdit={openEdit}
                returning={returningId === loan.id}
              />
            </li>
          ))}
        </ul>
      )}

      {!availableGames.length && activeLoans.length > 0 && (
        <p className="loans__hint">
          Tous vos jeux « possédés » sont actuellement prêtés.{' '}
          <Link to="/library">Gérer la collection</Link>
        </p>
      )}

      <Dialog
        visible={dialogMode != null}
        onHide={closeDialog}
        header={null}
        dismissableMask={!formLoading}
        closable={!formLoading}
        style={{ width: 'min(92vw, 32rem)' }}
        contentClassName="loans__dialog-content"
        appendTo={typeof document !== 'undefined' ? document.body : null}
      >
        <LoanForm
          mode={dialogMode || 'create'}
          games={availableGames}
          initialLoan={selectedLoan}
          onSubmit={handleSubmitLoan}
          onCancel={closeDialog}
          loading={formLoading}
        />
      </Dialog>
    </div>
  );
};

export default Loans;
