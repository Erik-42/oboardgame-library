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
  const [feedback, setFeedback] = useState(null);

  const playersLabel = `${game.min_players ?? game.player_min ?? '?'}-${game.max_players ?? game.player_max ?? '?'} joueurs`;
  const timeLabel = `${game.time ?? game.min_playtime ?? '?'} min`;
  const description =
    game.description ||
    game.description_preview ||
    (game.type ? `Type : ${game.type} · Âge ${game.age || '?'}+` : 'Pas de description.');

  const handleAdd = async () => {
    if (!logged) {
      navigate('/login', { state: { from: { pathname: '/boardgames' } } });
      return;
    }
    setAdding(true);
    setFeedback(null);
    try {
      await api.addExistingGameToLibrary(game.id, 'possédé');
      setFeedback({ severity: 'success', text: 'Ajouté à votre bibliothèque' });
      onAdded?.(game.id);
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Impossible d'ajouter ce jeu à la bibliothèque";
      setFeedback({ severity: 'error', text: message });
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="boardgame-card">
      <div className="boardgame-card__body">
        <h3 className="boardgame-card__title">{game.name}</h3>
        <p className="boardgame-card__meta">
          {playersLabel} · {timeLabel}
          {game.type ? ` · ${game.type}` : ''}
        </p>
        <p className="boardgame-card__description">{description}</p>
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
          label={logged ? 'Ajouter' : 'Connexion pour ajouter'}
          icon="pi pi-plus"
          className="p-button-sm p-button-success"
          loading={adding}
          onClick={handleAdd}
        />
      </div>
    </article>
  );
};

BoardGameCard.propTypes = {
  game: PropTypes.shape({
    id: PropTypes.number.isRequired,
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
  }).isRequired,
  onAdded: PropTypes.func,
};

export default BoardGameCard;
