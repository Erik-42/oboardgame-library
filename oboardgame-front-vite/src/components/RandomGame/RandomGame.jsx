import React, { useState } from 'react';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { Message } from 'primereact/message';
import { ProgressSpinner } from 'primereact/progressspinner';
import BoardGameCard from '../BoardGames/partials/BoardGameCard';
import * as api from '../../services/api';
import './RandomGame.css';

const typeOptions = [
  { label: 'Tous', value: null },
  { label: 'Dés', value: 'Dés' },
  { label: 'Cartes', value: 'Cartes' },
  { label: 'Plateau', value: 'Plateau' },
];

const RandomGame = () => {
  const [type, setType] = useState(null);
  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const pick = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.getRandomBoardgame({
        type: type || undefined,
      });
      setGame(response.data?.data || null);
    } catch (err) {
      setGame(null);
      setError(err.response?.data?.message || 'Aucun jeu trouvé.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="random-game">
      <header className="random-game__header">
        <h1 className="random-game__title">Sélection aléatoire</h1>
        <p className="random-game__subtitle">
          Tire un jeu au hasard dans le catalogue.
        </p>
      </header>

      <div className="random-game__controls">
        <Dropdown
          value={type}
          options={typeOptions}
          onChange={(e) => setType(e.value)}
          placeholder="Type"
          className="random-game__type"
        />
        <Button
          label="Tirer un jeu"
          icon="pi pi-replay"
          onClick={pick}
          loading={loading}
        />
      </div>

      {loading && (
        <div className="random-game__loading">
          <ProgressSpinner />
        </div>
      )}
      {error && <Message severity="warn" text={error} className="w-full" />}
      {!loading && game && (
        <div className="random-game__result">
          <BoardGameCard game={game} />
        </div>
      )}
    </div>
  );
};

export default RandomGame;
