import React, { useEffect, useState } from 'react';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Message } from 'primereact/message';
import FilterPanel from './partials/FilterPanel';
import BoardGameList from './partials/BoardGameList';
import SearchBar from '../SearchField/SearchBar';
import * as api from '../../services/api';
import './BoardGames.css';

const SOURCE_LABELS = {
  local: 'Catalogue local',
  bgg: 'BoardGameGeek',
  'bgg-search': 'Résultats BoardGameGeek',
  'bgg-hot': 'Tendances BoardGameGeek',
  'local-fallback': 'Catalogue local (secours)',
  all: 'Toutes les sources',
};

const BoardGames = () => {
  const [games, setGames] = useState([]);
  const [apiSource, setApiSource] = useState(null);
  const [catalogueSources, setCatalogueSources] = useState([]);
  const [selectedSource, setSelectedSource] = useState('local');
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

    const loadSources = async () => {
      try {
        const sources = await api.getCatalogueSources();
        if (!cancelled) setCatalogueSources(sources);
      } catch {
        // Sources optionnelles : on continue avec la liste par défaut
      }
    };

    loadSources();
  }, []);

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
          source: selectedSource === 'local' ? 'local' : selectedSource,
        });
        if (!cancelled) {
          setGames(response.data?.data || []);
          setApiSource(response.data?.source || null);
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
  }, [filters, query, selectedSource]);

  const handleSearch = (e) => {
    e.preventDefault();
    setQuery(searchInput.trim());
  };

  const handleSourceChange = (e) => {
    const val = e.value || 'local';
    setSelectedSource(val);
    setQuery('');
    setSearchInput('');
  };

  const sourceLabel =
    SOURCE_LABELS[apiSource] ||
    (selectedSource === 'all' ? 'Toutes les sources' : selectedSource) ||
    null;

  const sourceOptions = [
    { label: 'Catalogue local', value: 'local' },
    { label: 'BoardGameGeek', value: 'bgg' },
    { label: 'Toutes les sources', value: 'all' },
    ...catalogueSources.map((s) => ({
      label: `${s.label} (${s.enabled ? 'disponible' : 'indisponible'})`,
      value: s.key,
      disabled: !s.enabled,
    })),
  ];

  return (
    <div className="boardgames">
      <div className="boardgames__header">
        <div className="boardgames__header-row">
          <div>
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
          <div className="boardgames__source-selector">
            <label className="boardgames__source-label">Source :</label>
            <Dropdown
              value={sourceOptions.find((o) => o.value === selectedSource) || sourceOptions[0]}
              options={sourceOptions}
              optionLabel="label"
              optionValue="value"
              onChange={handleSourceChange}
              className="w-full"
              placeholder="Sélectionner une source"
            />
          </div>
        </div>
      </div>

      <SearchBar
        id="boardgames-search"
        value={searchInput}
        onChange={(e) => setSearchInput(e.target.value)}
        onSubmit={handleSearch}
        placeholder="Rechercher un jeu (ex. Azul, Catan…)"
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
