import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { 
  fetchLibrary, 
  addGameToLibrary, 
  updateGameInLibrary, 
  removeGameFromLibrary 
} from '../../actions/library_actions';
import LibraryGameCard from './partials/LibraryGameCard';
import SearchField from '../SearchField/SearchField';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Message } from 'primereact/message';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { confirmDialog } from 'primereact/confirmdialog';
import { MultiSelect } from 'primereact/multiselect';
import { InputSwitch } from 'primereact/inputswitch';
import { Slider } from 'primereact/slider';
import { InputTextarea } from 'primereact/inputtextarea';
import * as api from '../../services/api';
import {
  getPlaytimeMinutes,
  matchesPlayerFilter,
  matchesPlaytimeFilter,
} from './libraryUtils';
import './Library.css';

const Library = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { games = [], loading, error } = useSelector((state) => state.library);
  
  // États pour la boîte de dialogue
  const [displayDialog, setDisplayDialog] = useState(false);
  const [editingGame, setEditingGame] = useState(null);
  const [gameForm, setGameForm] = useState({
    name: '',
    description: '',
    players: '1-4',
    playtime: '30-60 min',
    age: 8,
    type: 'Plateau',
    status: 'possédé',
    borrower_name: '',
    rating: 5,
    comment: '',
    image: ''
  });
  
  // Options pour les filtres
  const playerOptions = [
    { label: '1-2 joueurs', value: '1-2' },
    { label: '1-4 joueurs', value: '1-4' },
    { label: '2-6 joueurs', value: '2-6' },
    { label: '4-8 joueurs', value: '4-8' },
  ];
  
  const playtimeOptions = [
    { label: '15-30 minutes', value: '15-30 min' },
    { label: '30-60 minutes', value: '30-60 min' },
    { label: '1-2 heures', value: '1-2h' },
    { label: '2+ heures', value: '2h+' },
  ];

  const typeOptions = [
    { label: 'Dés', value: 'Dés' },
    { label: 'Cartes', value: 'Cartes' },
    { label: 'Plateau', value: 'Plateau' },
  ];

  const statusOptions = [
    { label: 'Possédé', value: 'possédé' },
    { label: 'Souhaité', value: 'souhaité' },
    { label: 'Emprunté', value: 'emprunté' },
    { label: 'Joué', value: 'joué' },
  ];

  const sortOptions = [
    { label: 'Nom (A-Z)', value: 'name-asc' },
    { label: 'Nom (Z-A)', value: 'name-desc' },
    { label: 'Note (croissante)', value: 'rating-asc' },
    { label: 'Note (décroissante)', value: 'rating-desc' },
    { label: 'Durée (croissante)', value: 'playtime-asc' },
    { label: 'Durée (décroissante)', value: 'playtime-desc' },
    { label: 'Joueurs (croissant)', value: 'players-asc' },
    { label: 'Joueurs (décroissant)', value: 'players-desc' },
  ];
  
  // États pour les filtres
  const [filters, setFilters] = useState({
    searchQuery: '',
    players: [],
    playtime: [],
    availableOnly: false,
    minRating: 0,
    sortBy: 'name-asc'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [actionFeedback, setActionFeedback] = useState(null);

  useEffect(() => {
    dispatch(fetchLibrary());
  }, [dispatch]);

  useEffect(() => {
    if (!actionFeedback) return undefined;
    const timeout = setTimeout(() => setActionFeedback(null), 5000);
    return () => clearTimeout(timeout);
  }, [actionFeedback]);
  
  // Normalise une entrée library API → forme UI
  const normalizeGame = (game) => {
    if (!game) {
      return {
        id: null,
        boardgame: {
          id: null,
          name: 'Jeu inconnu',
          description: '',
          min_players: 1,
          max_players: 4,
          playtime: '30 min',
          players: '1-4',
          image: '',
          type: 'Plateau',
          age: 8,
        },
        status: 'possédé',
        available: true,
      };
    }

    const rawBoardgame = game.boardgame || (game.name ? game : {});
    const playerMin = rawBoardgame.player_min ?? rawBoardgame.min_players ?? 1;
    const playerMax = rawBoardgame.player_max ?? rawBoardgame.max_players ?? playerMin;
    const time = rawBoardgame.time ?? rawBoardgame.playtime ?? 30;

    return {
      ...game,
      boardgame: {
        ...rawBoardgame,
        id: rawBoardgame.id || game.boardgame_id || null,
        name: rawBoardgame.name || 'Jeu inconnu',
        description:
          rawBoardgame.description ||
          (rawBoardgame.type
            ? `Type : ${rawBoardgame.type} · Âge ${rawBoardgame.age || '?'}+`
            : ''),
        min_players: playerMin,
        max_players: playerMax,
        player_min: playerMin,
        player_max: playerMax,
        playtime: typeof time === 'number' ? `${time} min` : String(time),
        players: `${playerMin}-${playerMax}`,
        image: rawBoardgame.image || rawBoardgame.thumbnail || '',
        type: rawBoardgame.type || 'Plateau',
        age: rawBoardgame.age ?? 8,
      },
      status: game.status || 'possédé',
      available: game.available !== undefined ? game.available : game.status !== 'emprunté',
      rating: game.rating != null ? Number(game.rating) : null,
      comment: game.comment || null,
    };
  };

  // Normaliser les jeux pour s'assurer qu'ils ont la bonne structure
  const normalizedGames = React.useMemo(() => {
    return games.map(normalizeGame);
  }, [games]);

  // Filtrer et trier les jeux en fonction des filtres
  const filteredGames = React.useMemo(() => {
    return normalizedGames.filter(game => {
      // Filtre par recherche
      const matchesSearch = !filters.searchQuery || 
        game.boardgame.name.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
        (game.boardgame.description && game.boardgame.description.toLowerCase().includes(filters.searchQuery.toLowerCase()));
      
      // Filtre par nombre de joueurs : les plages doivent se chevaucher.
      const matchesPlayers = matchesPlayerFilter(
        game.boardgame,
        filters.players,
        playerOptions
      );
      
      // Filtre par temps de jeu : comparaison en minutes, pas en libellés.
      const matchesPlaytime = matchesPlaytimeFilter(
        game.boardgame,
        filters.playtime,
        playtimeOptions
      );
      
      // Filtre par disponibilité
      const matchesAvailability = !filters.availableOnly || game.available;
      
      // Filtre par note minimale (note absente = 0, n'exclut pas si minRating vaut 0)
      const rating = Number(game.rating);
      const matchesRating =
        filters.minRating <= 0 ||
        (Number.isFinite(rating) && rating >= filters.minRating);

      return matchesSearch && matchesPlayers && matchesPlaytime && 
             matchesAvailability && matchesRating;
    }).sort((a, b) => {
      // Trier les jeux
      const [field, order] = filters.sortBy.split('-');
      const modifier = order === 'asc' ? 1 : -1;
      
      if (field === 'name') {
        return a.boardgame.name.localeCompare(b.boardgame.name) * modifier;
      } else if (field === 'playtime') {
        const timeA = getPlaytimeMinutes(a.boardgame.time ?? a.boardgame.playtime);
        const timeB = getPlaytimeMinutes(b.boardgame.time ?? b.boardgame.playtime);
        return (timeA - timeB) * modifier;
      } else if (field === 'players') {
        return (a.boardgame.max_players - b.boardgame.max_players) * modifier;
      } else if (field === 'rating') {
        const ratingA = a.rating != null && Number.isFinite(Number(a.rating)) ? Number(a.rating) : -1;
        const ratingB = b.rating != null && Number.isFinite(Number(b.rating)) ? Number(b.rating) : -1;
        return (ratingA - ratingB) * modifier;
      }
      return 0;
    });
  }, [normalizedGames, filters]);

  // Gestion des formulaires et des actions
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setGameForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSelectChange = (e, field) => {
    setGameForm((prev) => ({
      ...prev,
      [field]: e.value,
    }));
  };

  const openNewGameDialog = () => {
    setGameForm({
      name: '',
      description: '',
      players: '1-4',
      playtime: '30-60 min',
      age: 8,
      type: 'Plateau',
      status: 'possédé',
      borrower_name: '',
      rating: 5,
      comment: '',
      image: '',
    });
    setEditingGame(null);
    setSubmitError(null);
    setDisplayDialog(true);
    setIsSubmitting(false);
  };
  
  const closeDialog = () => {
    if (isSubmitting) return;
    setDisplayDialog(false);
    setEditingGame(null);
    setSubmitError(null);
  };

  const openEditDialog = (entry) => {
    const game = entry?.boardgame || entry || {};
    setEditingGame(entry?.id || null);
    const rating = entry?.rating ?? 5;
    const comment = entry?.comment || '';
    setGameForm({
      name: game.name || '',
      description: game.description || '',
      players: game.players || '1-4',
      playtime: game.playtime || '30-60 min',
      age: game.age || 8,
      type: game.type || 'Plateau',
      status: entry?.status || game.status || 'possédé',
      borrower_name: entry?.borrower_name || '',
      rating,
      comment,
      image: game.image || '',
      boardgame_id: game.id || entry?.boardgame_id,
    });
    setSubmitError(null);
    setDisplayDialog(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setSubmitError(null);

    if (gameForm.status === 'emprunté' && !gameForm.borrower_name.trim()) {
      setSubmitError("Indiquez le nom de l'emprunteur.");
      return;
    }
    if (gameForm.status === 'emprunté' && gameForm.borrower_name.trim().length > 100) {
      setSubmitError("Le nom de l'emprunteur ne doit pas dépasser 100 caractères.");
      return;
    }
    if (editingGame && (!Number.isInteger(Number(gameForm.rating)) || Number(gameForm.rating) < 1 || Number(gameForm.rating) > 10)) {
      setSubmitError('La note doit être un entier entre 1 et 10.');
      return;
    }

    setIsSubmitting(true);

    try {
      const gameData = {
        ...gameForm,
        min_players: gameForm.players
          ? parseInt(gameForm.players.split('-')[0], 10)
          : 1,
        max_players: gameForm.players
          ? parseInt(
              gameForm.players.split('-')[1] || gameForm.players.split('-')[0],
              10
            )
          : 4,
        age: parseInt(gameForm.age, 10) || 8,
        type: gameForm.type || 'Plateau',
        status: gameForm.status || 'possédé',
      };

      if (editingGame) {
        await dispatch(
          updateGameInLibrary({
            id: editingGame,
            status: gameData.status,
            borrower_name: gameForm.borrower_name,
          })
        ).unwrap();
        if (gameForm.boardgame_id) {
          await api.upsertNote(gameForm.boardgame_id, {
            rating: parseInt(gameForm.rating, 10) || 5,
            comment: gameForm.comment || '',
          });
        }
      } else {
        await dispatch(addGameToLibrary(gameData)).unwrap();
      }

      setDisplayDialog(false);
      setEditingGame(null);
      setGameForm({
        name: '',
        description: '',
        players: '1-4',
        playtime: '30-60 min',
        age: 8,
        type: 'Plateau',
        status: 'possédé',
        borrower_name: '',
        rating: 5,
        comment: '',
        image: '',
      });
      await dispatch(fetchLibrary());
    } catch (error) {
      const message =
        (typeof error === 'string' && error) ||
        error?.payload?.message ||
        error?.response?.data?.message ||
        error?.message ||
        "Une erreur est survenue lors de l'ajout du jeu.";
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = (id, gameName) => {
    confirmDialog({
      message: `Êtes-vous sûr de vouloir supprimer le jeu "${gameName}" ?`,
      header: 'Confirmation de suppression',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Oui, supprimer',
      rejectLabel: 'Annuler',
      acceptClassName: 'p-button-danger',
      accept: async () => {
        setActionFeedback(null);
        try {
          await dispatch(removeGameFromLibrary(id)).unwrap();
          setActionFeedback({ severity: 'success', text: 'Jeu supprimé de la bibliothèque.' });
        } catch (error) {
          setActionFeedback({
            severity: 'error',
            text: error?.message || error?.payload?.message || 'Impossible de supprimer le jeu.',
          });
        }
      },
      style: { width: '450px' },
      contentStyle: { 
        border: 'none',
        borderRadius: '6px',
        padding: '1.5rem'
      },
      headerStyle: { 
        borderBottom: '1px solid var(--color-border)',
        padding: '1rem 1.5rem'
      },
      footer: (options) => {
        return (
          <div className="flex justify-content-end gap-2">
            <Button 
              label="Annuler" 
              icon="pi pi-times" 
              className="p-button-text" 
              onClick={options.onHide} 
            />
            <Button 
              label="Oui, supprimer" 
              icon="pi pi-trash" 
              className="p-button-danger" 
              onClick={options.accept} 
              autoFocus 
            />
          </div>
        );
      }
    });
  };

  const handleRetry = () => {
    dispatch(fetchLibrary());
  };

  if (loading && games.length === 0 && !displayDialog) {
    return (
      <div className="flex justify-content-center align-items-center" style={{ height: '50vh' }}>
        <ProgressSpinner />
      </div>
    );
  }

  if (error && games.length === 0 && !displayDialog) {
    return (
      <div className="p-4">
        <Message 
          severity="error" 
          text={error} 
          className="mb-3"
        />
        <Button 
          label="Réessayer" 
          icon="pi pi-refresh" 
          onClick={handleRetry}
        />
      </div>
    );
  }

  // Rendu du formulaire de jeu
  const renderGameForm = () => (
    <form
      onSubmit={handleSubmit}
      className="library-dialog__form p-fluid"
    >
      {submitError && (
        <div className="mb-4">
          <Message severity="error" text={submitError} />
          <Button
            type="button"
            label="Fermer l'alerte"
            className="p-button-text p-button-sm mt-2"
            onClick={() => setSubmitError(null)}
          />
        </div>
      )}
      
      <div className="field">
        <label htmlFor="name">Nom du jeu</label>
        <InputText
          id="name"
          name="name"
          value={gameForm.name}
          onChange={handleInputChange}
          required
          className="mb-3 w-full"
          disabled={isSubmitting || Boolean(editingGame)}
        />
      </div>
      
      <div className="grid">
        <div className="col-12 md:col-6">
          <div className="field">
            <label htmlFor="players">Nombre de joueurs</label>
            <Dropdown
              id="players"
              value={gameForm.players}
              options={playerOptions}
              onChange={(e) => handleSelectChange(e, 'players')}
              placeholder="Sélectionnez..."
              className="mb-3 w-full"
              disabled={isSubmitting || Boolean(editingGame)}
              appendTo="self"
            />
          </div>
        </div>
        
        <div className="col-12 md:col-6">
          <div className="field">
            <label htmlFor="playtime">Temps de jeu</label>
            <Dropdown
              id="playtime"
              value={gameForm.playtime}
              options={playtimeOptions}
              onChange={(e) => handleSelectChange(e, 'playtime')}
              placeholder="Sélectionnez..."
              className="mb-3 w-full"
              disabled={isSubmitting || Boolean(editingGame)}
              appendTo="self"
            />
          </div>
        </div>
      </div>

      <div className="grid">
        <div className="col-12 md:col-4">
          <div className="field">
            <label htmlFor="age">Âge minimum</label>
            <InputText
              id="age"
              name="age"
              type="number"
              min={2}
              max={18}
              value={gameForm.age}
              onChange={handleInputChange}
              className="mb-3 w-full"
              disabled={isSubmitting || Boolean(editingGame)}
            />
          </div>
        </div>
        <div className="col-12 md:col-4">
          <div className="field">
            <label htmlFor="type">Type</label>
            <Dropdown
              id="type"
              value={gameForm.type}
              options={typeOptions}
              onChange={(e) => handleSelectChange(e, 'type')}
              className="mb-3 w-full"
              disabled={isSubmitting || Boolean(editingGame)}
              appendTo="self"
            />
          </div>
        </div>
        <div className="col-12 md:col-4">
          <div className="field">
            <label htmlFor="status">Statut</label>
            <Dropdown
              id="status"
              value={gameForm.status}
              options={statusOptions}
              onChange={(e) => handleSelectChange(e, 'status')}
              className="mb-3 w-full"
              disabled={isSubmitting}
              appendTo="self"
            />
          </div>
        </div>
      </div>

      {gameForm.status === 'emprunté' && (
        <div className="field">
          <label htmlFor="borrower_name">Emprunteur</label>
          <InputText
            id="borrower_name"
            name="borrower_name"
            value={gameForm.borrower_name}
            onChange={handleInputChange}
            className="mb-3 w-full"
            disabled={isSubmitting}
            placeholder="Nom de la personne"
            required
            maxLength={100}
          />
        </div>
      )}

      {editingGame && (
        <div className="grid library-dialog__notes">
          <div className="col-12 md:col-4">
            <div className="field">
              <label htmlFor="rating">Note /10</label>
              <InputText
                id="rating"
                name="rating"
                type="number"
                min={1}
                max={10}
                value={gameForm.rating}
                onChange={handleInputChange}
                className="library-dialog__rating mb-3 w-full"
                disabled={isSubmitting}
              />
            </div>
          </div>
          <div className="col-12 md:col-8">
            <div className="field">
              <label htmlFor="comment">Commentaire</label>
              <InputTextarea
                id="comment"
                name="comment"
                value={gameForm.comment}
                onChange={handleInputChange}
                rows={5}
                className="library-dialog__comment mb-3 w-full"
                disabled={isSubmitting}
              />
            </div>
          </div>
        </div>
      )}
      
      <div className="flex justify-content-end gap-2 mt-4">
        <Button
          type="button"
          label="Annuler"
          icon="pi pi-times"
          className="p-button-text"
          onClick={closeDialog}
          disabled={isSubmitting}
        />
        <Button
          type="submit"
          label={editingGame ? 'Mettre à jour' : 'Ajouter'}
          icon={isSubmitting ? 'pi pi-spin pi-spinner' : (editingGame ? 'pi pi-check' : 'pi pi-plus')}
          loading={isSubmitting}
          disabled={isSubmitting}
        />
      </div>
    </form>
  );

  // Rendu des filtres
  const renderFilters = () => (
    <div className="library-filters">
      <div className="library-filters__grid">
        <div className="library-filters__item library-filters__item--search">
          <SearchField
            id="library-search"
            label="Recherche"
            value={filters.searchQuery}
            onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
            placeholder="Rechercher un jeu…"
          />
        </div>

        <div className="library-filters__item">
          <label htmlFor="library-players" className="library-filters__label">
            Joueurs
          </label>
          <MultiSelect
            inputId="library-players"
            value={filters.players}
            options={playerOptions}
            onChange={(e) => setFilters({ ...filters, players: e.value })}
            display="chip"
            placeholder="Tous"
            className="w-full"
          />
        </div>

        <div className="library-filters__item">
          <label htmlFor="library-playtime" className="library-filters__label">
            Durée
          </label>
          <MultiSelect
            inputId="library-playtime"
            value={filters.playtime}
            options={playtimeOptions}
            onChange={(e) => setFilters({ ...filters, playtime: e.value })}
            display="chip"
            placeholder="Toutes"
            className="w-full"
          />
        </div>

        <div className="library-filters__item">
          <label htmlFor="library-sort" className="library-filters__label">
            Trier par
          </label>
          <Dropdown
            inputId="library-sort"
            value={filters.sortBy}
            options={sortOptions}
            onChange={(e) => setFilters({ ...filters, sortBy: e.value })}
            className="w-full"
          />
        </div>

        <div className="library-filters__item library-filters__item--switch">
          <InputSwitch
            inputId="library-available"
            checked={filters.availableOnly}
            onChange={(e) => setFilters({ ...filters, availableOnly: e.value })}
          />
          <label htmlFor="library-available" className="library-filters__switch-label">
            Disponible uniquement
          </label>
        </div>
      </div>

      <div className="library-filters__rating">
        <label htmlFor="library-rating" className="library-filters__label">
          Note minimale : {filters.minRating}
        </label>
        <Slider
          id="library-rating"
          value={filters.minRating}
          onChange={(e) => setFilters({ ...filters, minRating: e.value })}
          min={0}
          max={10}
          step={1}
          className="w-full"
        />
      </div>
    </div>
  );

  return (
    <div className="library">
      <div className="flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
        <h1>Ma Bibliothèque</h1>
        <Button
          label="Ajouter un jeu"
          icon="pi pi-plus"
          className="p-button-success"
          onClick={openNewGameDialog}
        />
      </div>
      
      {actionFeedback && (
        <Message
          severity={actionFeedback.severity}
          text={actionFeedback.text}
          className="w-full mb-3"
        />
      )}

      {/* Panneau de filtres */}
      {renderFilters()}
      
      <div className="flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <div style={{ color: 'var(--color-text-muted)' }}>
          {filteredGames.length} jeu{filteredGames.length > 1 ? 'x' : ''} trouvé{filteredGames.length > 1 ? 's' : ''}
        </div>
        <Button
          label="Réinitialiser les filtres"
          icon="pi pi-filter-slash"
          className="p-button-text p-button-sm"
          onClick={() => setFilters({
            searchQuery: '',
            players: [],
            playtime: [],
            availableOnly: false,
            minRating: 0,
            sortBy: 'name-asc'
          })}
        />
      </div>
      
      <Dialog
        visible={displayDialog}
        header={editingGame ? 'Modifier le statut et la note' : 'Ajouter un nouveau jeu'}
        modal
        appendTo={document.body}
        baseZIndex={1200}
        className="library-dialog p-fluid"
        style={{ width: 'min(92vw, 40rem)' }}
        contentStyle={{
          backgroundColor: 'var(--color-surface)',
          padding: '1rem 1.25rem 1.25rem',
          maxHeight: '70vh',
          overflowY: 'auto',
        }}
        headerStyle={{
          backgroundColor: 'var(--color-surface)',
          borderBottom: '1px solid var(--color-border)',
          color: 'var(--color-text)',
          fontWeight: 600,
        }}
        onHide={closeDialog}
        closable
        dismissableMask={!isSubmitting}
        blockScroll
      >
        {renderGameForm()}
      </Dialog>
      
      {filteredGames.length === 0 ? (
        <div className="text-center p-4">
          <i className="pi pi-inbox" style={{ fontSize: '3rem', color: 'var(--primary-color)' }} />
          <h3>{games.length === 0 ? 'Votre bibliothèque est vide' : 'Aucun jeu ne correspond aux filtres'}</h3>
          <p style={{ color: 'var(--color-text-secondary)' }}>
            {games.length === 0
              ? 'Ajoutez des jeux pour commencer'
              : 'Modifiez ou réinitialisez les filtres pour afficher votre collection.'}
          </p>
          {games.length === 0 ? (
            <Button
              label="Ajouter un jeu"
              icon="pi pi-plus"
              className="p-button-success mt-3"
              onClick={openNewGameDialog}
            />
          ) : (
            <Button
              label="Réinitialiser les filtres"
              icon="pi pi-filter-slash"
              className="p-button-outlined mt-3"
              onClick={() => setFilters({
                searchQuery: '',
                players: [],
                playtime: [],
                availableOnly: false,
                minRating: 0,
                sortBy: 'name-asc'
              })}
            />
          )}
        </div>
      ) : (
        <div className="grid">
          {filteredGames.map((entry) => {
            const game = entry.boardgame || {};
            return (
              <div key={entry.id} className="col-12 md:col-4 mb-4">
                <LibraryGameCard
                  game={game}
                  rating={entry.rating}
                  comment={entry.comment}
                  status={entry.status}
                />
                <div className="flex justify-content-center gap-2 mt-2">
                  <Button
                    icon="pi pi-pencil"
                    aria-label={`Modifier ${game.name || 'ce jeu'}`}
                    className="p-button-rounded p-button-text"
                    tooltip="Modifier"
                    tooltipOptions={{ position: 'top' }}
                    onClick={() => openEditDialog(entry)}
                  />
                  <Button
                    icon="pi pi-trash"
                    aria-label={`Supprimer ${game.name || 'ce jeu'}`}
                    className="p-button-rounded p-button-text p-button-danger"
                    tooltip="Supprimer"
                    tooltipOptions={{ position: 'top' }}
                    onClick={() => confirmDelete(entry.id, game.name || 'ce jeu')}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Library;
