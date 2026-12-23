import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Message } from 'primereact/message';
import * as api from '../../services/api';
import {
  fetchLibrary,
  updateGameInLibrary,
} from '../../actions/library_actions';
import BoardGameDetailHero from './partials/BoardGameDetailHero';
import BoardGameDetailInfo from './partials/BoardGameDetailInfo';
import BoardGameDetailStatus from './partials/BoardGameDetailStatus';
import BoardGameDetailNote from './partials/BoardGameDetailNote';
import BoardGameDetailActions from './partials/BoardGameDetailActions';
import './BoardGameDetail.css';

const findLibraryEntry = (libraryGames, game) => {
  if (!game || !libraryGames?.length) return null;
  return (
    libraryGames.find((entry) => {
      const boardgameId = entry.boardgame_id || entry.boardgame?.id;
      if (game.id && boardgameId === game.id) return true;
      if (game.bgg_id && entry.boardgame?.bgg_id === game.bgg_id) return true;
      return false;
    }) || null
  );
};

const BoardGameDetail = () => {
  const { id, bggId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { logged } = useSelector((state) => state.user);
  const libraryGames = useSelector((state) => state.library.games || []);

  const [game, setGame] = useState(null);
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [adding, setAdding] = useState(false);
  const [statusSaving, setStatusSaving] = useState(false);
  const [noteSaving, setNoteSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [statusDraft, setStatusDraft] = useState('possédé');
  const [borrowerDraft, setBorrowerDraft] = useState('');
  const [wishing, setWishing] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(null);
      setFeedback(null);
      try {
        const response = bggId
          ? await api.getBoardgameByBggId(bggId)
          : await api.getBoardgameById(id);
        if (cancelled) return;
        const data = response.data?.data || null;
        if (!data?.name) {
          setError('Jeu introuvable.');
          setGame(null);
          return;
        }
        setGame(data);

        if (logged && data.id) {
          try {
            const noteResponse = await api.getNoteForGame(data.id);
            if (!cancelled) setNote(noteResponse.data?.data || null);
          } catch {
            if (!cancelled) setNote(null);
          }
        } else if (!cancelled) {
          setNote(null);
        }
      } catch (err) {
        if (!cancelled) {
          setGame(null);
          setError(
            err.response?.data?.message ||
              'Impossible de charger la fiche du jeu.'
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [id, bggId, logged]);

  useEffect(() => {
    if (logged) dispatch(fetchLibrary());
  }, [logged, dispatch]);

  const libraryEntry = useMemo(
    () => findLibraryEntry(libraryGames, game),
    [libraryGames, game]
  );

  useEffect(() => {
    if (libraryEntry) {
      setStatusDraft(libraryEntry.status || 'possédé');
      setBorrowerDraft(libraryEntry.borrower_name || '');
    } else {
      setStatusDraft('possédé');
      setBorrowerDraft('');
    }
  }, [libraryEntry]);

  const handleAdd = async () => {
    if (!logged) {
      navigate('/login', {
        state: {
          from: {
            pathname: game?.id
              ? `/boardgames/${game.id}`
              : `/boardgames/bgg/${game?.bgg_id}`,
          },
        },
      });
      return;
    }
    setAdding(true);
    setFeedback(null);
    try {
      await api.addCatalogueGameToLibrary(game, 'possédé');
      await dispatch(fetchLibrary());
      setFeedback({ severity: 'success', text: 'Ajouté à votre bibliothèque.' });
      if (!game.id && game.bgg_id) {
        const refreshed = await api.getBoardgameByBggId(game.bgg_id);
        setGame(refreshed.data?.data || game);
      }
    } catch (err) {
      setFeedback({
        severity: 'error',
        text:
          err.response?.data?.message ||
          "Impossible d'ajouter ce jeu à la bibliothèque.",
      });
    } finally {
      setAdding(false);
    }
  };

  const handleAddToWishlist = async () => {
    if (!logged) {
      navigate('/login', {
        state: {
          from: {
            pathname: game?.id
              ? `/boardgames/${game.id}`
              : `/boardgames/bgg/${game?.bgg_id}`,
          },
        },
      });
      return;
    }
    setWishing(true);
    setFeedback(null);
    try {
      await api.addGameToLibrary({ ...game, status: 'souhaité' });
      setFeedback({ severity: 'success', text: 'Ajouté à votre wishlist.' });
      await dispatch(fetchLibrary());
    } catch (err) {
      setFeedback({
        severity: 'error',
        text:
          err.response?.data?.message ||
          "Impossible d'ajouter ce jeu à la wishlist.",
      });
    } finally {
      setWishing(false);
    }
  };

  const handleSaveStatus = async () => {
    if (!libraryEntry?.id) return;
    setStatusSaving(true);
    setFeedback(null);
    try {
      await dispatch(
        updateGameInLibrary({
          id: libraryEntry.id,
          status: statusDraft,
          borrower_name:
            statusDraft === 'emprunté' ? borrowerDraft.trim() : undefined,
        })
      ).unwrap();
      await dispatch(fetchLibrary());
      setFeedback({ severity: 'success', text: 'Statut mis à jour.' });
    } catch (err) {
      setFeedback({
        severity: 'error',
        text:
          err?.message ||
          err?.payload?.message ||
          'Impossible de mettre à jour le statut.',
      });
    } finally {
      setStatusSaving(false);
    }
  };

  const handleSaveNote = async ({ rating, comment }) => {
    if (!game?.id) return;
    setNoteSaving(true);
    setFeedback(null);
    try {
      const { data } = await api.upsertNote(game.id, { rating, comment });
      setNote(data?.data || { rating, comment });
      await dispatch(fetchLibrary());
      setFeedback({ severity: 'success', text: 'Note enregistrée.' });
    } catch (err) {
      setFeedback({
        severity: 'error',
        text:
          err.response?.data?.message ||
          "Impossible d'enregistrer la note.",
      });
    } finally {
      setNoteSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="boardgame-detail boardgame-detail--loading">
        <ProgressSpinner />
      </div>
    );
  }

  if (error || !game) {
    return (
      <div className="boardgame-detail">
        <Message
          severity="warn"
          text={error || 'Jeu introuvable.'}
          className="w-full"
        />
        <div className="boardgame-detail__back">
          <button
            type="button"
            className="boardgame-detail__back-btn"
            onClick={() => navigate(-1)}
          >
            Retour
          </button>
        </div>
      </div>
    );
  }

  const noteRating =
    note?.rating != null
      ? Number(note.rating)
      : libraryEntry?.rating != null
        ? Number(libraryEntry.rating)
        : null;

  return (
    <div className="boardgame-detail">
      <BoardGameDetailHero
        game={game}
        status={libraryEntry?.status || null}
        rating={Number.isFinite(noteRating) ? noteRating : null}
      />
      <BoardGameDetailInfo game={game} />

      <div className="boardgame-detail__panels">
        <BoardGameDetailStatus
          logged={logged}
          libraryEntry={libraryEntry}
          statusDraft={statusDraft}
          borrowerDraft={borrowerDraft}
          saving={statusSaving}
          adding={adding}
          onStatusChange={setStatusDraft}
          onBorrowerChange={setBorrowerDraft}
          onSave={handleSaveStatus}
          onAdd={handleAdd}
        />
        <BoardGameDetailNote
          logged={logged}
          canEdit={Boolean(logged && game.id && libraryEntry)}
          note={note}
          saving={noteSaving}
          onSave={handleSaveNote}
        />
      </div>

      {feedback && (
        <Message
          className="w-full mt-3"
          severity={feedback.severity}
          text={feedback.text}
        />
      )}
      <BoardGameDetailActions
        logged={logged}
        inLibrary={Boolean(libraryEntry)}
        adding={adding}
        wishing={wishing}
        onAdd={handleAdd}
        onAddToWishlist={handleAddToWishlist}
        onBack={() => navigate(-1)}
        bggUrl={game.bgg_url}
      />
    </div>
  );
};

export default BoardGameDetail;
