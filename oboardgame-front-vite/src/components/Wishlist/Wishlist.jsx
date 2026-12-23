import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Message } from 'primereact/message';
import { Button } from 'primereact/button';
import { useNavigate } from 'react-router-dom';
import { fetchWishlist, removeGameFromLibrary } from '../../actions/library_actions';
import './Wishlist.css';

const Wishlist = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { wishlist, loading, error } = useSelector((state) => state.library || {});
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    dispatch(fetchWishlist());
  }, [dispatch]);

  const handleRemove = async (id) => {
    try {
      await dispatch(removeGameFromLibrary(id)).unwrap();
      setFeedback({ severity: 'success', text: 'Jeu retiré de la wishlist.' });
    } catch (err) {
      setFeedback({
        severity: 'error',
        text: err?.message || "Impossible de retirer le jeu de la wishlist.",
      });
    }
  };

  const handleViewGame = (game) => {
    if (game.id) navigate(`/boardgames/${game.id}`);
    else if (game.bgg_id) navigate(`/boardgames/bgg/${game.bgg_id}`);
  };

  if (loading) {
    return (
      <div className="wishlist">
        <div className="wishlist__loading">
          <ProgressSpinner />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="wishlist">
        <Message severity="error" text={error} className="w-full" />
      </div>
    );
  }

  return (
    <div className="wishlist">
      <header className="wishlist__header">
        <h1 className="wishlist__title">Ma wishlist</h1>
        <p className="wishlist__subtitle">
          Jeux que vous souhaitez acquérir ({wishlist.length})
        </p>
      </header>

      {wishlist.length === 0 && (
        <div className="wishlist__empty">
          <Message
            severity="info"
            text="Votre wishlist est vide. Ajoutez des jeux depuis le catalogue en cliquant sur « Ajouter à la wishlist »."
            className="w-full"
          />
        </div>
      )}

      {wishlist.length > 0 && (
        <div className="wishlist__list">
          {wishlist.map((entry) => {
            const game = entry.boardgame || {};
            return (
              <article key={entry.id} className="wishlist__item">
                <div className="wishlist__item-media">
                  {game.thumbnail || game.image ? (
                    <img
                      className="wishlist__item-image"
                      src={game.thumbnail || game.image}
                      alt={game.name || 'Jeu de société'}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <span className="wishlist__item-placeholder" aria-hidden="true">
                      <i className="pi pi-box" />
                    </span>
                  )}
                </div>
                <div className="wishlist__item-body">
                  <h3 className="wishlist__item-title">
                    <button
                      type="button"
                      className="wishlist__item-title-link"
                      onClick={() => handleViewGame(game)}
                    >
                      {game.name}
                    </button>
                  </h3>
                  <p className="wishlist__item-meta">
                    {game.player_min && game.player_max
                      ? `${game.player_min}–${game.player_max} joueurs`
                      : '—'
                    }
                    {game.time ? ` · ${game.time} min` : ''}
                    {game.type ? ` · ${game.type}` : ''}
                    {game.yearpublished ? ` · ${game.yearpublished}` : ''}
                  </p>
                  {game.bgg_url && (
                    <a
                      href={game.bgg_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="wishlist__item-bgg"
                    >
                      Voir sur BoardGameGeek
                    </a>
                  )}
                </div>
                <div className="wishlist__item-actions">
                  <Button
                    label="Détails"
                    icon="pi pi-info-circle"
                    className="p-button-sm p-button-outlined"
                    onClick={() => handleViewGame(game)}
                  />
                  <Button
                    label="Retirer"
                    icon="pi pi-trash"
                    className="p-button-sm p-button-danger"
                    onClick={() => handleRemove(entry.id)}
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}

      {feedback && (
        <Message
          className="w-full mt-3"
          severity={feedback.severity}
          text={feedback.text}
        />
      )}
    </div>
  );
};

export default Wishlist;
