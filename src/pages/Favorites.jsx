import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Favorites() {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [pokemonList, setPokemonList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Load favorites from localStorage
    const savedFavorites = JSON.parse(localStorage.getItem('pokedex_favorites') || '[]');
    setFavorites(savedFavorites);

    // Fetch the pokemon list details
    fetchPokemonDetails(savedFavorites);
  }, []);

  const fetchPokemonDetails = async (favIds) => {
    if (favIds.length === 0) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Fetch details for all favorited pokemon in parallel
      const detailsList = await Promise.all(
        favIds.map(async (id) => {
          try {
            const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
            if (!res.ok) throw new Error();
            return await res.json();
          } catch {
            return null; // fallback for failed single load
          }
        })
      );

      const validPokemon = detailsList.filter(p => p !== null);
      setPokemonList(validPokemon);
    } catch (err) {
      console.error(err);
      setError('Failed to load your favorite Pokémon details.');
    } finally {
      setLoading(false);
    }
  };

  const removeFromFavorites = (e, id) => {
    e.stopPropagation(); // prevent card click navigation
    const updatedFavs = favorites.filter(favId => favId !== id);
    setFavorites(updatedFavs);
    localStorage.setItem('pokedex_favorites', JSON.stringify(updatedFavs));
    setPokemonList(pokemonList.filter(p => p.id !== id));
  };

  return (
    <div className="animate-slide-in">
      <div className="info-section-title" style={{ fontSize: '24px', marginBottom: '24px' }}>
        <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
        My Favorite Pokémon
      </div>

      {loading && (
        <div className="pokemon-grid">
          {Array.from({ length: 4 }).map((_, index) => (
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
          <div className="error-title">Oops!</div>
          <div className="error-msg">{error}</div>
          <button className="retry-btn" onClick={() => fetchPokemonDetails(favorites)}>Retry</button>
        </div>
      )}

      {!loading && !error && pokemonList.length === 0 && (
        <div className="error-wrapper animate-slide-in" style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>
          <div className="error-title" style={{ color: 'var(--text-primary)' }}>No Favorites Yet</div>
          <div className="error-msg" style={{ color: 'var(--text-secondary)' }}>
            You haven't favorited any Pokémon yet! Go to the home page, browse the Pokédex, and tap the heart icon on any card to save them here.
          </div>
          <button className="retry-btn" style={{ backgroundColor: 'var(--secondary)' }} onClick={() => navigate('/')}>
            Browse Pokédex
          </button>
        </div>
      )}

      {!loading && !error && pokemonList.length > 0 && (
        <div className="pokemon-grid">
          {pokemonList.map((pokemon) => {
            const primaryType = pokemon.types[0].type.name;
            const padId = pokemon.id.toString().padStart(3, '0');
            const officialArtwork = pokemon.sprites.other['official-artwork'].front_default;
            const defaultSprite = pokemon.sprites.front_default;
            const imageSrc = officialArtwork || defaultSprite;

            return (
              <div
                key={pokemon.id}
                className={`pokemon-card hover-${primaryType} animate-slide-in`}
                onClick={() => navigate(`/pokemon/${pokemon.name}`)}
              >
                <button
                  className="card-favorite-btn active"
                  onClick={(e) => removeFromFavorites(e, pokemon.id)}
                  title="Remove from Favorites"
                >
                  <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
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

export default Favorites;
