import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

function PokemonDetail() {
  const { name } = useParams();
  const navigate = useNavigate();

  const [pokemon, setPokemon] = useState(null);
  const [species, setSpecies] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [animateStats, setAnimateStats] = useState(false);
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    fetchPokemonDetails();
    const savedFavorites = JSON.parse(localStorage.getItem('pokedex_favorites') || '[]');
    setFavorites(savedFavorites);
  }, [name]);

  const fetchPokemonDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      setAnimateStats(false);

      // Fetch core details
      const pokemonRes = await fetch(`https://pokeapi.co/api/v2/pokemon/${name.toLowerCase()}`);
      if (!pokemonRes.ok) {
        throw new Error(`Pokémon "${name}" not found.`);
      }
      const pokemonData = await pokemonRes.json();
      setPokemon(pokemonData);

      // Fetch species info (description)
      try {
        const speciesRes = await fetch(pokemonData.species.url);
        if (speciesRes.ok) {
          const speciesData = await speciesRes.json();
          setSpecies(speciesData);
        }
      } catch (speciesErr) {
        console.warn('Species details failed to fetch', speciesErr);
      }

      // Trigger animations for stats progress bars
      setTimeout(() => {
        setAnimateStats(true);
      }, 100);

    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to fetch details. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = () => {
    if (!pokemon) return;
    const id = pokemon.id;
    let updatedFavorites;
    if (favorites.includes(id)) {
      updatedFavorites = favorites.filter(favId => favId !== id);
    } else {
      updatedFavorites = [...favorites, id];
    }
    setFavorites(updatedFavorites);
    localStorage.setItem('pokedex_favorites', JSON.stringify(updatedFavorites));
    
    // Dispatch custom event to notify App.jsx header favorites count
    window.dispatchEvent(new Event('favorites-updated'));
  };

  if (loading) {
    return (
      <div className="loading-wrapper">
        <div className="spinner-icon"></div>
        <div className="loading-text">Analyzing database records for {name}...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="animate-slide-in">
        <button className="back-btn" onClick={() => navigate('/')}>
          <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Pokédex
        </button>
        <div className="error-wrapper">
          <div className="error-title">Entry Not Found</div>
          <div className="error-msg">{error}</div>
          <button className="retry-btn" onClick={fetchPokemonDetails}>Try Again</button>
        </div>
      </div>
    );
  }

  if (!pokemon) return null;

  const primaryType = pokemon.types[0].type.name;
  const padId = pokemon.id.toString().padStart(3, '0');
  const officialArtwork = pokemon.sprites.other['official-artwork'].front_default;
  const defaultSprite = pokemon.sprites.front_default;
  const imageSrc = officialArtwork || defaultSprite;
  const isFavorite = favorites.includes(pokemon.id);

  // Find English flavor text description
  const description = species?.flavor_text_entries?.find(
    (entry) => entry.language.name === 'en'
  )?.flavor_text.replace(/\f/g, ' ') || 'No Pokédex database entry available for this Pokémon.';

  // Map stat names for better display
  const statNameMap = {
    hp: 'HP',
    attack: 'Attack',
    defense: 'Defense',
    'special-attack': 'Sp. Atk',
    'special-defense': 'Sp. Def',
    speed: 'Speed',
  };

  const statColorMap = {
    hp: '#ff5350',
    attack: '#f59e0b',
    defense: '#3b82f6',
    'special-attack': '#a855f7',
    'special-defense': '#10b981',
    speed: '#ec4899',
  };

  return (
    <div className="animate-slide-in">
      <button className="back-btn" onClick={() => navigate(-1)}>
        <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Back to Pokédex
      </button>

      <div className="detail-container">
        {/* Left Side Info Panel */}
        <div className="detail-card detail-left">
          <div className="detail-img-box" style={{ backgroundColor: `var(--type-${primaryType}-bg)` }}>
            <div className="detail-img-glow" style={{ backgroundColor: `var(--type-${primaryType}-txt)` }}></div>
            <img className="detail-img" src={imageSrc} alt={pokemon.name} />
          </div>

          <div className="detail-name-row" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
            <div className="detail-id">#{padId}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', justifyContent: 'center' }}>
              <h1 className="detail-name" style={{ margin: 0 }}>{pokemon.name}</h1>
              <button
                className={`detail-favorite-btn ${isFavorite ? 'active' : ''}`}
                onClick={toggleFavorite}
                style={{
                  color: isFavorite ? 'var(--primary)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  padding: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'none',
                  border: 'none',
                  outline: 'none',
                  transition: 'all 0.2s ease',
                }}
                title={isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
              >
                <svg width="28" height="28" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
            </div>
          </div>

          <div className="detail-types">
            {pokemon.types.map((t) => (
              <span key={t.type.name} className={`type-tag tag-${t.type.name}`}>
                {t.type.name}
              </span>
            ))}
          </div>

          <div className="detail-specs-table">
            <div className="spec-item">
              <span className="spec-value">{(pokemon.height / 10).toFixed(1)}m</span>
              <span className="spec-label">Height</span>
            </div>
            <div className="spec-item">
              <span className="spec-value">{(pokemon.weight / 10).toFixed(1)}kg</span>
              <span className="spec-label">Weight</span>
            </div>
            <div className="spec-item">
              <span className="spec-value">{pokemon.base_experience || '—'}</span>
              <span className="spec-label">Base EXP</span>
            </div>
          </div>
        </div>

        {/* Right Side Stats & Capabilities Panel */}
        <div className="detail-card detail-right">
          <div>
            <h2 className="info-section-title">
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Pokédex Entry
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '16px', lineHeight: '1.6', fontStyle: 'italic' }}>
              "{description}"
            </p>
          </div>

          {/* Stats Bar chart */}
          <div>
            <h2 className="info-section-title">
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Base Stats
            </h2>
            <div className="stats-list">
              {pokemon.stats.map((statObj) => {
                const statKey = statObj.stat.name;
                const value = statObj.base_stat;
                const percent = Math.min((value / 160) * 100, 100);
                const displayLabel = statNameMap[statKey] || statKey;
                const barColor = statColorMap[statKey] || 'var(--secondary)';

                return (
                  <div className="stat-row" key={statKey}>
                    <span className="stat-label">{displayLabel}</span>
                    <span className="stat-value">{value}</span>
                    <div className="stat-bar-outer">
                      <div
                        className="stat-bar-inner"
                        style={{
                          width: animateStats ? `${percent}%` : '0%',
                          backgroundColor: barColor,
                        }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Abilities */}
          <div>
            <h2 className="info-section-title">
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
              Abilities
            </h2>
            <div className="abilities-container">
              {pokemon.abilities.map((a) => (
                <span
                  key={a.ability.name}
                  className={`ability-badge ${a.is_hidden ? 'hidden-ability' : ''}`}
                >
                  {a.ability.name.replace('-', ' ')}
                  {a.is_hidden && ' (Hidden)'}
                </span>
              ))}
            </div>
          </div>

          {/* Featured Moves */}
          <div>
            <h2 className="info-section-title">
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Featured Moves
            </h2>
            <div className="moves-grid">
              {pokemon.moves.slice(0, 12).map((m) => (
                <span className="move-tag" key={m.move.name}>
                  {m.move.name.replace('-', ' ')}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PokemonDetail;
