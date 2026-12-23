import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import * as api from '../../../services/api';
import './BoardGameCard.css';

const BoardGameCard = ({ game, onAdded }) => {
  const navigate = useNavigate();
  const { logged } = useSelector((state) => state.user);
  const [adding, setAdding] = useState(false);
  const [wishing, setWishing] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const playersLabel = `${game.min_players ?? game.player_min ?? '?'}-${game.max_players ?? game.player_max ?? '?'} joueurs`;
  const timeLabel = `${game.time ?? game.min_playtime ?? '?'} min`;
  const description =
    game.description ||
    game.description_preview ||
    (game.type ? `Type : ${game.type} · Âge ${game.age || '?'}+` : 'Pas de description.');
  const cover = game.thumbnail || game.image || '';
  const detailPath = api.getBoardgameDetailPath(game);

  const handleAdd = async () => {
    if (!logged) {
      navigate('/login', { state: { from: { pathname: '/boardgames' } } });
      return;
    }
    setAdding(true);
    setFeedback(null);
    try {
      await api.addCatalogueGameToLibrary(game, 'possédé');
      setFeedback({ severity: 'success', text: 'Ajouté à votre bibliothèque' });
      onAdded?.(game.id || game.bgg_id);
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Impossible d'ajouter ce jeu à la bibliothèque";
      setFeedback({ severity: 'error', text: message });
    } finally {
      setAdding(false);
    }
  };

  const handleAddToWishlist = async () => {
    if (!logged) {
      navigate('/login', { state: { from: { pathname: '/boardgames' } } });
      return;
    }
    setWishing(true);
    setFeedback(null);
    try {
      await api.addGameToLibrary({ ...game, status: 'souhaité' });
      setFeedback({ severity: 'success', text: 'Ajouté à votre wishlist' });
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Impossible d'ajouter ce jeu à la wishlist";
      setFeedback({ severity: 'error', text: message });
    } finally {
      setWishing(false);
    }
  };

  const handleDetails = () => {
    if (detailPath) navigate(detailPath);
  };

  return (
    <article className="boardgame-card">
      {cover ? (
        <div className="boardgame-card__media">
          <img
            className="boardgame-card__image"
            src={cover}
            alt={game.name || 'Jeu de société'}
            loading="lazy"
            decoding="async"
          />
        </div>
      ) : (
        <div className="boardgame-card__media boardgame-card__media--placeholder">
          <span className="boardgame-card__placeholder" aria-hidden="true">
            <i className="pi pi-box" />
          </span>
        </div>
      )}
      <div className="boardgame-card__body">
        <h3 className="boardgame-card__title">{game.name}</h3>
        <p className="boardgame-card__meta">
          {playersLabel} · {timeLabel}
          {game.type ? ` · ${game.type}` : ''}
          {game.yearpublished ? ` · ${game.yearpublished}` : ''}
        </p>
        <p className="boardgame-card__description">{description}</p>
        {game.bgg_url && (
          <a
            className="boardgame-card__bgg"
            href={game.bgg_url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Voir sur BoardGameGeek
          </a>
        )}
        {feedback && (
          <Message
            className="boardgame-card__feedback"
            severity={feedback.severity}
            text={feedback.text}
          />
        )}
      </div>
      <div className="boardgame-card__actions">
        <Button
          label="Détails"
          icon="pi pi-info-circle"
          className="p-button-sm p-button-outlined"
          onClick={handleDetails}
          disabled={!detailPath}
        />
        <Button
          label={logged ? 'Ajouter' : 'Se connecter'}
          icon={logged ? 'pi pi-plus' : 'pi pi-sign-in'}
          className="p-button-sm p-button-success"
          loading={adding}
          onClick={handleAdd}
        />
        <Button
          label={logged ? 'Wishlist' : 'Se connecter'}
          icon={logged ? 'pi pi-heart' : 'pi pi-sign-in'}
          className="p-button-sm p-button-help"
          loading={wishing}
          onClick={handleAddToWishlist}
        />
      </div>
    </article>
  );
};

BoardGameCard.propTypes = {
  game: PropTypes.shape({
    id: PropTypes.number,
    bgg_id: PropTypes.number,
    name: PropTypes.string.isRequired,
    min_players: PropTypes.number,
    max_players: PropTypes.number,
    player_min: PropTypes.number,
    player_max: PropTypes.number,
    time: PropTypes.number,
    min_playtime: PropTypes.number,
    type: PropTypes.string,
    age: PropTypes.number,
    description: PropTypes.string,
    description_preview: PropTypes.string,
    image: PropTypes.string,
    thumbnail: PropTypes.string,
    yearpublished: PropTypes.number,
    bgg_url: PropTypes.string,
  }).isRequired,
  onAdded: PropTypes.func,
};

export default BoardGameCard;
