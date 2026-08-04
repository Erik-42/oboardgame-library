import React from 'react';
import PropTypes from 'prop-types';
import './BoardGameDetailHero.css';

const BoardGameDetailHero = ({
  game,
  status = null,
  rating = null,
}) => {
  const cover = game.image || game.thumbnail || '';

  return (
    <section className="boardgame-detail-hero" aria-labelledby="boardgame-detail-title">
      <div className="boardgame-detail-hero__media">
        {cover ? (
          <img
            className="boardgame-detail-hero__image"
            src={cover}
            alt={game.name || 'Jeu de société'}
            decoding="async"
          />
        ) : (
          <span className="boardgame-detail-hero__placeholder" aria-hidden="true">
            <i className="pi pi-box" />
          </span>
        )}
      </div>
      <div className="boardgame-detail-hero__content">
        <p className="boardgame-detail-hero__eyebrow">Fiche jeu</p>
        <h1 id="boardgame-detail-title" className="boardgame-detail-hero__title">
          {game.name || 'Jeu'}
        </h1>
        {game.yearpublished ? (
          <p className="boardgame-detail-hero__year">{game.yearpublished}</p>
        ) : null}

        <div className="boardgame-detail-hero__badges">
          {status ? (
            <span className={`boardgame-detail-hero__badge boardgame-detail-hero__badge--${status}`}>
              {status}
            </span>
          ) : null}
          {rating != null ? (
            <span className="boardgame-detail-hero__badge boardgame-detail-hero__badge--rating">
              <i className="pi pi-star-fill" aria-hidden="true" />
              {rating}/10
            </span>
          ) : null}
        </div>
      </div>
    </section>
  );
};

BoardGameDetailHero.propTypes = {
  game: PropTypes.shape({
    name: PropTypes.string,
    image: PropTypes.string,
    thumbnail: PropTypes.string,
    yearpublished: PropTypes.number,
  }).isRequired,
  status: PropTypes.string,
  rating: PropTypes.number,
};

export default BoardGameDetailHero;
