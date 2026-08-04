import React from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';

const LibraryGameCard = ({
  game = {
    id: 0,
    name: '',
    description: '',
    players: '',
    playtime: '',
    image: ''
  }
}) => {
  const navigate = useNavigate();

  // Fonction pour générer un SVG de placeholder
  const getPlaceholderSvg = (text) => {
    return `data:image/svg+xml;utf8,<svg width="200" height="200" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="%23f0f0f0"/>
      <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="12" text-anchor="middle" dominant-baseline="middle" fill="%23666">
        ${text || 'Image non disponible'}
      </text>
    </svg>`;
  };

  // Valeurs par défaut pour les propriétés manquantes
  const gameData = {
    id: game.id || 0,
    name: game.name || 'Jeu sans nom',
    description: game.description || 'Aucune description disponible',
    players: game.players || '1-4',
    playtime: game.playtime || '30-60 min',
    image: game.image || getPlaceholderSvg('Jeu sans image'),
  };

  const navigateToGame = (gameId) => {
    if (gameId) {
      navigate(`/boardgames/${gameId}`);
    }
  };

  const header = (
    <div className="flex justify-content-center p-3">
      <img 
        src={gameData.image} 
        alt={gameData.name} 
        className="shadow-2 border-round" 
        style={{ maxWidth: '200px', maxHeight: '200px', objectFit: 'contain' }}
        onError={(e) => {
          e.target.onerror = null; // Évite les boucles d'erreur
          e.target.src = getPlaceholderSvg('Image non disponible');
        }}
      />
    </div>
  );

  const footer = (
    <div className="flex justify-content-end gap-2">
      <Button 
        label="Voir détails" 
        icon="pi pi-search" 
        className="p-button-outlined"
        onClick={() => navigateToGame(gameData.id)}
        disabled={!gameData.id}
      />
    </div>
  );

  return (
    <Card 
      title={gameData.name}
      subTitle={`${gameData.players} joueurs • ${gameData.playtime}`}
      className="h-full flex flex-column"
      header={header}
      footer={footer}
    >
      <p className="m-0 mt-2">{gameData.description}</p>
    </Card>
  );
};

LibraryGameCard.propTypes = {
  game: PropTypes.shape({
    id: PropTypes.number,
    name: PropTypes.string,
    description: PropTypes.string,
    players: PropTypes.string,
    playtime: PropTypes.string,
    image: PropTypes.string,
  })
};

// Les valeurs par défaut sont maintenant définies dans la signature de la fonction

export default LibraryGameCard;
