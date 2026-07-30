import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const POKEMON_TYPES = [
  'normal', 'fire', 'water', 'grass', 'electric', 'ice',
  'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug',
  'rock', 'ghost', 'dragon', 'steel', 'dark', 'fairy'
];

function PokedexHome() {
  const navigate = useNavigate();
  const [pokemonList, setPokemonList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [favorites, setFavorites] = useState([]);

  // Filter and Sort states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [sortBy, setSortBy] = useState('id-asc');

  useEffect(() => {
    fetchPokemon();
    // Load favorites from localStorage
    const savedFavorites = JSON.parse(localStorage.getItem('pokedex_favorites') || '[]');
    setFavorites(savedFavorites);
  }, []);

  const fetchPokemon = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('https://pokeapi.co/api/v2/pokemon?limit=151');
      if (!response.ok) {
        throw new Error('Failed to load Pokémon list from PokeAPI.');
      }
      const data = await response.json();
      
      // Fetch detail data for all 151 pokemon in parallel
      const detailsList = await Promise.all(
        data.results.map(async (p) => {
          try {
            const detailRes = await fetch(p.url);
            if (!detailRes.ok) throw new Error();
            return await detailRes.json();
          } catch {
            return null; // fallback for any failed individual load
          }
        })
      );

      // Filter out any failed results
      const validPokemon = detailsList.filter(p => p !== null);
      setPokemonList(validPokemon);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch Pokémon data. Please check your network connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = (e, id) => {
    e.stopPropagation(); // Prevent card navigation trigger
    let updatedFavorites;
    if (favorites.includes(id)) {
      updatedFavorites = favorites.filter(favId => favId !== id);
    } else {
      updatedFavorites = [...favorites, id];
    }
    setFavorites(updatedFavorites);
    localStorage.setItem('pokedex_favorites', JSON.stringify(updatedFavorites));
    
    // Dispatch a custom storage event so other components (e.g. Header counter) update instantly
    window.dispatchEvent(new Event('favorites-updated'));
  };

  // Filtered and Sorted list calculation
  const filteredAndSortedPokemon = pokemonList
    .filter((pokemon) => {
      const matchesSearch = pokemon.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            pokemon.id.toString() === searchQuery;
      const matchesType = !selectedType || pokemon.types.some(t => t.type.name === selectedType);
      return matchesSearch && matchesType;
    })
    .sort((a, b) => {
      if (sortBy === 'id-asc') return a.id - b.id;
      if (sortBy === 'id-desc') return b.id - a.id;
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
      return 0;
    });

  const handleTypeClick = (type) => {
    if (selectedType === type) {
      setSelectedType(''); // Toggle off
    } else {
      setSelectedType(type);
    }
  };

  return (
    <div className="animate-slide-in">
      <div className="controls-panel">
        <div className="search-row">
          <div className="search-box-wrapper">
            <svg className="search-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search by name or national ID..."
              className="search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <select
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="id-asc">ID: Low to High</option>
            <option value="id-desc">ID: High to Low</option>
            <option value="name-asc">Name: A to Z</option>
            <option value="name-desc">Name: Z to A</option>
          </select>
        </div>

        <div className="type-filters-container">
          <span className="filter-title">Filter by Type</span>
          <div className="types-list">
            {POKEMON_TYPES.map((type) => {
              const isActive = selectedType === type;
              return (
                <button
                  key={type}
                  className={`type-pill ${isActive ? `active-${type}` : ''}`}
                  onClick={() => handleTypeClick(type)}
                >
                  {type}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {loading && (
        <div className="pokemon-grid">
          {Array.from({ length: 12 }).map((_, index) => (
            <div className="skeleton-card" key={index}>
              <div className="skeleton-shimmer skeleton-image"></div>
              <div className="skeleton-shimmer skeleton-text"></div>
              <div className="skeleton-tags">
                <div className="skeleton-shimmer skeleton-tag"></div>
                <div className="skeleton-shimmer skeleton-tag"></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {error && !loading && (
        <div className="error-wrapper animate-slide-in">
          <div className="error-title">Oops! Something went wrong</div>
          <div className="error-msg">{error}</div>
          <button className="retry-btn" onClick={fetchPokemon}>Retry Fetch</button>
        </div>
      )}

      {!loading && !error && filteredAndSortedPokemon.length === 0 && (
        <div className="error-wrapper animate-slide-in">
          <div className="error-title">No Pokémon Found</div>
          <div className="error-msg">We couldn't find any Pokémon matching your current filters. Try resetting them!</div>
          <button
            className="retry-btn"
            onClick={() => {
              setSearchQuery('');
              setSelectedType('');
            }}
          >
            Reset Filters
          </button>
        </div>
      )}

      {!loading && !error && filteredAndSortedPokemon.length > 0 && (
        <div className="pokemon-grid">
          {filteredAndSortedPokemon.map((pokemon) => {
            const primaryType = pokemon.types[0].type.name;
            const padId = pokemon.id.toString().padStart(3, '0');
            const officialArtwork = pokemon.sprites.other['official-artwork'].front_default;
            const defaultSprite = pokemon.sprites.front_default;
            const imageSrc = officialArtwork || defaultSprite;
            const isFavorite = favorites.includes(pokemon.id);

            return (
              <div
                key={pokemon.id}
                className={`pokemon-card hover-${primaryType} animate-slide-in`}
                onClick={() => navigate(`/pokemon/${pokemon.name}`)}
              >
                {/* Favorite Heart Button */}
                <button
                  className={`card-favorite-btn ${isFavorite ? 'active' : ''}`}
                  onClick={(e) => toggleFavorite(e, pokemon.id)}
                  title={isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
                >
                  <svg width="20" height="20" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </button>

                <span className="pokemon-card-id">#{padId}</span>
                <div className="pokemon-card-img-wrapper" style={{ backgroundColor: `var(--type-${primaryType}-bg)` }}>
                  <img
                    className="pokemon-card-img"
                    src={imageSrc}
                    alt={pokemon.name}
                    loading="lazy"
                  />
                </div>
                <h3 className="pokemon-card-name">{pokemon.name}</h3>
                <div className="pokemon-card-types">
                  {pokemon.types.map((t) => (
                    <span
                      key={t.type.name}
                      className={`type-tag tag-${t.type.name}`}
                    >
                      {t.type.name}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default PokedexHome;
