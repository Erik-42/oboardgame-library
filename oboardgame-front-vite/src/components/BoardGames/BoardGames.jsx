import React, { useEffect, useState } from 'react';
import { Button } from 'primereact/button';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Message } from 'primereact/message';
import FilterPanel from './partials/FilterPanel';
import BoardGameList from './partials/BoardGameList';
import SearchBar from '../SearchField/SearchBar';
import * as api from '../../services/api';
import './BoardGames.css';

const BoardGames = () => {
  const [games, setGames] = useState([]);
  const [source, setSource] = useState(null);
  const [warning, setWarning] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [searchInput, setSearchInput] = useState('');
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
      setWarning(null);
      try {
        const response = await api.getBoardgames({
          q: query || undefined,
          type: filters.type || undefined,
          players: filters.players || undefined,
          duration: filters.duration || undefined,
        });
        if (!cancelled) {
          setGames(response.data?.data || []);
          setSource(response.data?.source || null);
          setWarning(response.data?.warning || null);
        }
      } catch (err) {
        if (!cancelled) {
          const status = err.response?.status;
          setError(
            status === 404
              ? "API indisponible : le backend n'est pas déployé en production (/api)."
              : err.response?.data?.message ||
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
  }, [filters, query]);

  const handleSearch = (e) => {
    e.preventDefault();
    setQuery(searchInput.trim());
  };

  const sourceLabel =
    source === 'bgg-hot'
      ? 'Tendances BoardGameGeek'
      : source === 'bgg-search'
        ? 'Résultats BoardGameGeek'
        : source === 'local-fallback'
          ? 'Catalogue local (secours)'
          : source === 'local'
            ? 'Catalogue local'
            : null;

  return (
    <div className="boardgames">
      <div className="boardgames__header">
        <h1 className="boardgames__title">Catalogue</h1>
        <p className="boardgames__subtitle">
          Données issues de{' '}
          <a
            href="https://boardgamegeek.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            BoardGameGeek
          </a>
          {' '}
          — recherchez un titre ou parcourez les tendances.
        </p>
      </div>

      <SearchBar
        id="boardgames-search"
        value={searchInput}
        onChange={(e) => setSearchInput(e.target.value)}
        onSubmit={handleSearch}
        placeholder="Rechercher sur BoardGameGeek (ex. Azul, Catan…)"
        secondaryAction={
          query ? (
            <Button
              type="button"
              label="Tendances"
              className="p-button-outlined"
              onClick={() => {
                setSearchInput('');
                setQuery('');
              }}
            />
          ) : null
        }
      />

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
          {!loading && warning && (
            <Message severity="warn" text={warning} className="w-full mb-3" />
          )}
          {!loading && !error && (
            <>
              <p className="boardgames__count">
                {games.length} jeu{games.length > 1 ? 'x' : ''}
                {sourceLabel ? ` · ${sourceLabel}` : ''}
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
