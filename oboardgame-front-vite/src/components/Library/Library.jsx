import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { 
  fetchLibrary, 
  addGameToLibrary, 
  updateGameInLibrary, 
  removeGameFromLibrary 
} from '../../actions/library_actions';
import LibraryHeader from './partials/LibraryHeader';
import LibraryGameCard from './partials/LibraryGameCard';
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
import { Divider } from 'primereact/divider';
import { InputTextarea } from 'primereact/inputtextarea';
import * as api from '../../services/api';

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
        id: rawBoardgame.id || game.boardgame_id || game.id,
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
        image: rawBoardgame.image || '',
        type: rawBoardgame.type || 'Plateau',
        age: rawBoardgame.age ?? 8,
      },
      status: game.status || 'possédé',
      available: game.available !== undefined ? game.available : game.status !== 'emprunté',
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
      
      // Filtre par nombre de joueurs
      const matchesPlayers = filters.players.length === 0 || 
        filters.players.includes(game.boardgame.players);
      
      // Filtre par temps de jeu
      const matchesPlaytime = filters.playtime.length === 0 || 
        filters.playtime.includes(game.boardgame.playtime);
      
      // Filtre par disponibilité
      const matchesAvailability = !filters.availableOnly || game.available;
      
      // Filtre par note minimale
      const matchesRating = game.rating >= filters.minRating;
      
      return matchesSearch && matchesPlayers && matchesPlaytime && 
             matchesAvailability && matchesRating;
    }).sort((a, b) => {
      // Trier les jeux
      const [field, order] = filters.sortBy.split('-');
      const modifier = order === 'asc' ? 1 : -1;
      
      if (field === 'name') {
        return a.boardgame.name.localeCompare(b.boardgame.name) * modifier;
      } else if (field === 'playtime') {
        return (a.boardgame.playtime > b.boardgame.playtime ? 1 : -1) * modifier;
      } else if (field === 'players') {
        return (a.boardgame.max_players - b.boardgame.max_players) * modifier;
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
    setDisplayDialog(false);
    setEditingGame(null);
    setSubmitError(null);
    setIsSubmitting(false); // Reset submission state
  };

  const openEditDialog = async (game) => {
    setEditingGame(game.id);
    let rating = 5;
    let comment = '';
    try {
      const boardgameId = game.boardgame?.id || game.boardgame_id;
      if (boardgameId) {
        const { data } = await api.getNoteForGame(boardgameId);
        rating = data?.data?.rating ?? 5;
        comment = data?.data?.comment || '';
      }
    } catch {
      // pas de note existante
    }
    setGameForm({
      name: game.boardgame?.name || game.name || '',
      description: game.boardgame?.description || game.description || '',
      players: game.boardgame?.players || '1-4',
      playtime: game.boardgame?.playtime || '30-60 min',
      age: game.boardgame?.age || 8,
      type: game.boardgame?.type || 'Plateau',
      status: game.status || 'possédé',
      borrower_name: game.borrower_name || '',
      rating,
      comment,
      image: game.boardgame?.image || game.image || '',
      boardgame_id: game.boardgame?.id || game.boardgame_id,
    });
    setSubmitError(null);
    setDisplayDialog(true);
  };

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);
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
      }
      
      // Close the dialog first
      setDisplayDialog(false);
      
      // Reset editing state
      setEditingGame(null);
      
      // Refresh the library
      await dispatch(fetchLibrary());
      
    } catch (error) {
      console.error('Erreur lors de la soumission du formulaire:', error);
      setSubmitError('Une erreur est survenue lors de l\'ajout du jeu. Veuillez réessayer.');
      throw error; // Re-throw to prevent dialog from closing on error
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
        try {
          await dispatch(removeGameFromLibrary(id));
          dispatch(fetchLibrary());
          // Afficher un message de succès (optionnel)
        } catch (error) {
          console.error('Erreur lors de la suppression :', error);
        }
      },
      style: { width: '450px' },
      contentStyle: { 
        border: 'none',
        borderRadius: '6px',
        padding: '1.5rem'
      },
      headerStyle: { 
        borderBottom: '1px solid var(--surface-border)',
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

  if (loading && games.length === 0) {
    return (
      <div className="flex justify-content-center align-items-center" style={{ height: '50vh' }}>
        <ProgressSpinner />
      </div>
    );
  }

  if (error) {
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
      className="p-fluid"
      style={{
        backgroundColor: '#1a1f29',
        padding: '1.5rem',
        borderRadius: '6px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.2), 0 2px 4px -1px rgba(0, 0, 0, 0.1)',
        border: '1px solid rgba(255, 255, 255, 0.05)'
      }}
    >
      {submitError && (
        <div className="mb-4">
          <Message 
            severity="error" 
            text={submitError} 
            onClear={() => setSubmitError(null)}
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
          disabled={isSubmitting}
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
              disabled={isSubmitting}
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
              disabled={isSubmitting}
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
          />
        </div>
      )}

      {editingGame && (
        <div className="grid">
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
                className="mb-3 w-full"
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
                rows={2}
                className="mb-3 w-full"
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
          onClick={() => setDisplayDialog(false)}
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
    <div className="mb-4 p-3" style={{
      backgroundColor: '#1a1f29',
      borderRadius: '6px',
      border: '1px solid rgba(255, 255, 255, 0.1)'
    }}>
      <div className="grid">
        <div className="col-12 md:col-4">
          <span className="p-float-label">
            <InputText
              id="search"
              value={filters.searchQuery}
              onChange={(e) => setFilters({...filters, searchQuery: e.target.value})}
              className="w-full"
              placeholder="Rechercher un jeu..."
            />
            <label htmlFor="search">Recherche</label>
          </span>
        </div>
        
        <div className="col-12 md:col-2">
          <span className="p-float-label">
            <MultiSelect
              id="players"
              value={filters.players}
              options={playerOptions}
              onChange={(e) => setFilters({...filters, players: e.value})}
              display="chip"
              placeholder="Joueurs"
              className="w-full"
            />
            <label htmlFor="players">Joueurs</label>
          </span>
        </div>
        
        <div className="col-12 md:col-2">
          <span className="p-float-label">
            <MultiSelect
              id="playtime"
              value={filters.playtime}
              options={playtimeOptions}
              onChange={(e) => setFilters({...filters, playtime: e.value})}
              display="chip"
              placeholder="Durée"
              className="w-full"
            />
            <label htmlFor="playtime">Durée</label>
          </span>
        </div>
        
        <div className="col-12 md:col-2">
          <span className="p-float-label">
            <Dropdown
              id="sort"
              value={filters.sortBy}
              options={sortOptions}
              onChange={(e) => setFilters({...filters, sortBy: e.value})}
              className="w-full"
            />
            <label htmlFor="sort">Trier par</label>
          </span>
        </div>
        
        <div className="col-12 md:col-2 flex align-items-center gap-2">
          <InputSwitch
            id="available"
            checked={filters.availableOnly}
            onChange={(e) => setFilters({...filters, availableOnly: e.value})}
          />
          <label htmlFor="available" className="text-sm">Disponible uniquement</label>
        </div>
      </div>
      
      <div className="mt-3">
        <label htmlFor="rating" className="block mb-2">Note minimale: {filters.minRating}</label>
        <Slider
          id="rating"
          value={filters.minRating}
          onChange={(e) => setFilters({...filters, minRating: e.value})}
          min={0}
          max={5}
          step={0.5}
          className="w-full"
        />
      </div>
    </div>
  );

  return (
    <div className="p-4">
      <div className="flex justify-content-between align-items-center mb-4">
        <h1>Ma Bibliothèque</h1>
        <Button
          label="Ajouter un jeu"
          icon="pi pi-plus"
          className="p-button-success"
          onClick={openNewGameDialog}
        />
      </div>
      
      {/* Panneau de filtres */}
      {renderFilters()}
      
      <div className="flex justify-content-between align-items-center mb-3">
        <div className="text-500">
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
        header={editingGame ? 'Modifier le jeu' : 'Ajouter un nouveau jeu'}
        modal
        className="p-fluid"
        style={{ 
          backgroundColor: '#1a1f29',
          borderRadius: '8px',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}
        contentStyle={{ 
          backgroundColor: '#1a1f29',
          borderRadius: '0 0 8px 8px',
          padding: '0',
          border: 'none',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.2)'
        }}
        headerStyle={{
          backgroundColor: '#1a1f29',
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
          padding: '1.5rem',
          margin: 0,
          borderTopLeftRadius: '8px',
          borderTopRightRadius: '8px',
          color: '#f8fafc',
          fontWeight: 500
        }}
        onHide={closeDialog}
        closable={!isSubmitting}
        dismissableMask={!isSubmitting}
      >
        {renderGameForm()}
      </Dialog>
      
      {filteredGames.length === 0 ? (
        <div className="text-center p-4">
          <i className="pi pi-inbox" style={{ fontSize: '3rem', color: 'var(--primary-color)' }} />
          <h3>Votre bibliothèque est vide</h3>
          <p className="text-600">Ajoutez des jeux pour commencer</p>
          <Button
            label="Ajouter un jeu"
            icon="pi pi-plus"
            className="p-button-success mt-3"
            onClick={openNewGameDialog}
          />
        </div>
      ) : (
        <div className="grid">
          {filteredGames.map((entry) => {
            const game = entry.boardgame || {};
            return (
              <div key={entry.id} className="col-12 md:col-4 mb-4">
                <LibraryGameCard game={game} />
                <div className="flex justify-content-center gap-2 mt-2">
                  <Button
                    icon="pi pi-pencil"
                    className="p-button-rounded p-button-text"
                    tooltip="Modifier"
                    tooltipOptions={{ position: 'top' }}
                    onClick={() => openEditDialog(game)}
                  />
                  <Button
                    icon="pi pi-trash"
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
