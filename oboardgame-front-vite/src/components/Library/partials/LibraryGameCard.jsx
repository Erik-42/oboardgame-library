import React from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import { Button } from 'primereact/button';
import GameRating from './GameRating';
import { getBoardgameDetailPath } from '../../../services/api';
import './LibraryGameCard.css';

const getPlaceholderSvg = (text) =>
  `data:image/svg+xml;utf8,<svg width="200" height="200" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
    <rect width="100%" height="100%" fill="%231A2F4A"/>
    <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="12" text-anchor="middle" dominant-baseline="middle" fill="%238F8878">
      ${encodeURIComponent(text || 'Image non disponible')}
    </text>
  </svg>`;

const LibraryGameCard = ({
  game = {},
  rating = null,
  comment = null,
  status = null,
}) => {
  const navigate = useNavigate();
  const name = game.name || 'Jeu sans nom';
  const description =
    game.description || 'Aucune description disponible';
  const players = game.players || '1-4';
  const playtime = game.playtime || '30-60 min';
  const image = game.image || game.thumbnail || getPlaceholderSvg('Jeu sans image');
  const detailPath = getBoardgameDetailPath(game);

  return (
    <article className="library-game-card">
      <div className="library-game-card__media">
        <img
          className="library-game-card__image"
          src={image}
          alt={name}
          loading="lazy"
          decoding="async"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = getPlaceholderSvg('Image non disponible');
          }}
        />
        {status ? (
          <span className="library-game-card__status">{status}</span>
        ) : null}
      </div>

      <div className="library-game-card__body">
        <h3 className="library-game-card__title">{name}</h3>
        <p className="library-game-card__meta">
          {players} joueurs · {playtime}
        </p>
        <p className="library-game-card__description">{description}</p>
        <GameRating rating={rating} comment={comment} />
      </div>

      <div className="library-game-card__actions">
        <Button
          type="button"
          label="Détails"
          icon="pi pi-info-circle"
          className="p-button-sm p-button-outlined"
          disabled={!detailPath}
          onClick={() => detailPath && navigate(detailPath)}
        />
      </div>
    </article>
  );
};

LibraryGameCard.propTypes = {
  game: PropTypes.shape({
    id: PropTypes.number,
    bgg_id: PropTypes.number,
    name: PropTypes.string,
    description: PropTypes.string,
    players: PropTypes.string,
    playtime: PropTypes.string,
    image: PropTypes.string,
    thumbnail: PropTypes.string,
  }),
  rating: PropTypes.number,
  comment: PropTypes.string,
  status: PropTypes.string,
};

export default LibraryGameCard;
