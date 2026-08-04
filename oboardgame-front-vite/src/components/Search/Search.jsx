import React, { useState } from 'react';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Message } from 'primereact/message';
import BoardGameList from '../BoardGames/partials/BoardGameList';
import * as api from '../../services/api';
import './Search.css';

const playersOptions = [
  { label: '1 joueur', value: '1' },
  { label: '2 joueurs', value: '2' },
  { label: '3-4 joueurs', value: '3-4' },
  { label: '5+ joueurs', value: '5+' },
];

const durationOptions = [
  { label: 'Moins de 30 min', value: '30' },
  { label: '30 min - 1h', value: '30-60' },
  { label: '1h - 2h', value: '60-120' },
  { label: 'Plus de 2h', value: '120+' },
];

const typeOptions = [
  { label: 'Dés', value: 'Dés' },
  { label: 'Cartes', value: 'Cartes' },
  { label: 'Plateau', value: 'Plateau' },
];

const Search = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    players: null,
    duration: null,
    type: null,
  });
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSearched(true);
    try {
      const response = await api.getBoardgames({
        q: searchTerm.trim() || undefined,
        players: filters.players || undefined,
        duration: filters.duration || undefined,
        type: filters.type || undefined,
      });
      setGames(response.data?.data || []);
    } catch (err) {
      setGames([]);
      setError(
        err.response?.data?.message || 'La recherche a échoué. Réessaie.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="search">
      <section className="search__form-panel">
        <h1 className="search__title">Rechercher un jeu</h1>
        <form className="search__form" onSubmit={handleSearch}>
          <div className="search__field">
            <label className="search__label" htmlFor="search-q">
              Nom du jeu
            </label>
            <InputText
              id="search-q"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search__input w-full"
              placeholder="Ex. Catan, Azul…"
            />
          </div>

          <div className="search__filters">
            <div className="search__field">
              <label className="search__label" htmlFor="search-players">
                Joueurs
              </label>
              <Dropdown
                inputId="search-players"
                value={filters.players}
                options={playersOptions}
                onChange={(e) =>
                  setFilters({ ...filters, players: e.value })
                }
                className="w-full"
                showClear
                placeholder="Tous"
              />
            </div>
            <div className="search__field">
              <label className="search__label" htmlFor="search-duration">
                Durée
              </label>
              <Dropdown
                inputId="search-duration"
                value={filters.duration}
                options={durationOptions}
                onChange={(e) =>
                  setFilters({ ...filters, duration: e.value })
                }
                className="w-full"
                showClear
                placeholder="Toutes"
              />
            </div>
            <div className="search__field">
              <label className="search__label" htmlFor="search-type">
                Type
              </label>
              <Dropdown
                inputId="search-type"
                value={filters.type}
                options={typeOptions}
                onChange={(e) => setFilters({ ...filters, type: e.value })}
                className="w-full"
                showClear
                placeholder="Tous"
              />
            </div>
          </div>

          <div className="search__actions">
            <Button
              type="submit"
              label="Rechercher"
              icon="pi pi-search"
              loading={loading}
            />
          </div>
        </form>
      </section>

      <section className="search__results">
        {loading && (
          <div className="search__loading">
            <ProgressSpinner />
          </div>
        )}
        {!loading && error && (
          <Message severity="error" text={error} className="w-full" />
        )}
        {!loading && searched && !error && (
          <>
            <p className="search__count">
              {games.length} résultat{games.length > 1 ? 's' : ''}
            </p>
            <BoardGameList games={games} />
          </>
        )}
      </section>
    </div>
  );
};

export default Search;
