import React from 'react';
import PropTypes from 'prop-types';
import './BoardGameDetailInfo.css';

const BoardGameDetailInfo = ({ game }) => {
  const players = `${game.min_players ?? game.player_min ?? '?'}–${game.max_players ?? game.player_max ?? '?'}`;
  const time = game.time ?? game.min_playtime;
  const description =
    game.description_full ||
    game.description ||
    game.description_preview ||
    'Aucune description disponible pour ce jeu.';

  const facts = [
    { label: 'Joueurs', value: `${players} joueurs` },
    { label: 'Durée', value: time != null ? `${time} min` : '—' },
    { label: 'Âge', value: game.age != null ? `${game.age}+` : '—' },
    { label: 'Type', value: game.type || '—' },
    { label: 'Année', value: game.yearpublished != null ? String(game.yearpublished) : '—' },
    { label: 'Source', value: game.source ? (game.source === 'bgg' ? 'BoardGameGeek' : game.source) : '—' },
  ];

  const categories = Array.isArray(game.categories) ? game.categories : [];
  const mechanics = Array.isArray(game.mechanics) ? game.mechanics : [];

  return (
    <div className="boardgame-detail-info">
      <section className="boardgame-detail-info__section" aria-labelledby="boardgame-facts-title">
        <h2 id="boardgame-facts-title" className="boardgame-detail-info__title">
          Caractéristiques
        </h2>
        <ul className="boardgame-detail-info__facts">
          {facts.map((fact) => (
            <li key={fact.label} className="boardgame-detail-info__fact">
              <span className="boardgame-detail-info__fact-label">{fact.label}</span>
              <span className="boardgame-detail-info__fact-value">{fact.value}</span>
            </li>
          ))}
          {categories.length > 0 && (
            <li key="categories" className="boardgame-detail-info__fact">
              <span className="boardgame-detail-info__fact-label">Catégories</span>
              <span className="boardgame-detail-info__fact-value">{categories.join(', ')}</span>
            </li>
          )}
          {mechanics.length > 0 && (
            <li key="mechanics" className="boardgame-detail-info__fact">
              <span className="boardgame-detail-info__fact-label">Mécanismes</span>
              <span className="boardgame-detail-info__fact-value">{mechanics.join(', ')}</span>
            </li>
          )}
        </ul>
      </section>

      <section className="boardgame-detail-info__section" aria-labelledby="boardgame-desc-title">
        <h2 id="boardgame-desc-title" className="boardgame-detail-info__title">
          Description
        </h2>
        <p className="boardgame-detail-info__description">{description}</p>
      </section>

      {game.external_url && (
        <section className="boardgame-detail-info__section" aria-labelledby="boardgame-source-title">
          <h2 id="boardgame-source-title" className="boardgame-detail-info__title">
            Source
          </h2>
          <a
            href={game.external_url}
            target="_blank"
            rel="noopener noreferrer"
            className="boardgame-detail-info__source-link"
          >
            Voir sur {game.source === 'bgg' ? 'BoardGameGeek' : game.source || 'le catalogue externe'}
          </a>
        </section>
      )}
    </div>
  );
};

BoardGameDetailInfo.propTypes = {
  game: PropTypes.object.isRequired,
};

export default BoardGameDetailInfo;
