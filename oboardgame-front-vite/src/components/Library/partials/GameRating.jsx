import React from 'react';
import PropTypes from 'prop-types';
import './GameRating.css';

const GameRating = ({ rating = null, comment = null, size = 'md' }) => {
  const hasRating = rating != null && Number.isFinite(Number(rating));

  if (!hasRating && !comment) {
    return (
      <div className={`game-rating game-rating--${size} game-rating--empty`}>
        <i className="pi pi-star game-rating__icon" aria-hidden="true" />
        <span className="game-rating__label">Pas encore noté</span>
      </div>
    );
  }

  return (
    <div className={`game-rating game-rating--${size}`}>
      {hasRating && (
        <span className="game-rating__score" aria-label={`Note ${rating} sur 10`}>
          <i className="pi pi-star-fill game-rating__icon" aria-hidden="true" />
          <span className="game-rating__value">{rating}</span>
          <span className="game-rating__max">/10</span>
        </span>
      )}
      {comment ? (
        <p className="game-rating__comment">{comment}</p>
      ) : null}
    </div>
  );
};

GameRating.propTypes = {
  rating: PropTypes.number,
  comment: PropTypes.string,
  size: PropTypes.oneOf(['sm', 'md']),
};

export default GameRating;
