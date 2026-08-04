import React from 'react';
import PropTypes from 'prop-types';
import BoardGameCard from './BoardGameCard';
import './BoardGameList.css';

const BoardGameList = ({ games, onAdded }) => {
  if (!games || games.length === 0) {
    return <p className="boardgame-list__empty">Aucun jeu à afficher.</p>;
  }

  return (
    <div className="boardgame-list">
      {games.map((game) => (
        <div key={game.id} className="boardgame-list__item">
          <BoardGameCard game={game} onAdded={onAdded} />
        </div>
      ))}
    </div>
  );
};

BoardGameList.propTypes = {
  games: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired,
    })
  ).isRequired,
  onAdded: PropTypes.func,
};

export default BoardGameList;
