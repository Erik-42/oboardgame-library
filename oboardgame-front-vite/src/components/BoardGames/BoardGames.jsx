import React, { useEffect, useState } from 'react';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Message } from 'primereact/message';
import FilterPanel from './partials/FilterPanel';
import BoardGameList from './partials/BoardGameList';
import * as api from '../../services/api';
import './BoardGames.css';

const BoardGames = () => {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    type: null,
    players: null,
    duration: null,
  });

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await api.getBoardgames({
          type: filters.type || undefined,
          players: filters.players || undefined,
          duration: filters.duration || undefined,
        });
        if (!cancelled) {
          setGames(response.data?.data || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              'Impossible de charger le catalogue de jeux.'
          );
          setGames([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [filters]);

  return (
    <div className="boardgames">
      <header className="boardgames__header">
        <h1 className="boardgames__title">Catalogue</h1>
        <p className="boardgames__subtitle">
          Parcourez les jeux de la base et ajoutez-les à votre bibliothèque.
        </p>
      </header>

      <div className="boardgames__layout">
        <div className="boardgames__filters">
          <FilterPanel filters={filters} onChange={setFilters} />
        </div>
        <div className="boardgames__content">
          {loading && (
            <div className="boardgames__loading">
              <ProgressSpinner />
            </div>
          )}
          {!loading && error && (
            <Message severity="error" text={error} className="w-full" />
          )}
          {!loading && !error && (
            <>
              <p className="boardgames__count">
                {games.length} jeu{games.length > 1 ? 'x' : ''}
              </p>
              <BoardGameList games={games} />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default BoardGames;
