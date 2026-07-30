import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, NavLink } from 'react-router-dom';
import PokedexHome from './pages/PokedexHome.jsx';
import PokemonDetail from './pages/PokemonDetail.jsx';
import Favorites from './pages/Favorites.jsx';

function App() {
  const [favCount, setFavCount] = useState(0);

  useEffect(() => {
    const updateCount = () => {
      const saved = JSON.parse(localStorage.getItem('pokedex_favorites') || '[]');
      setFavCount(saved.length);
    };

    updateCount();
    
    // Listen to custom updates from other pages
    window.addEventListener('favorites-updated', updateCount);
    // Also listen to direct storage events from other tabs
    window.addEventListener('storage', updateCount);

    return () => {
      window.removeEventListener('favorites-updated', updateCount);
      window.removeEventListener('storage', updateCount);
    };
  }, []);

  return (
    <BrowserRouter>
      <div className="app-container">
        {/* Persistent Application Header */}
        <header className="app-header">
          <Link to="/" className="logo-container">
            {/* Custom Premium SVG Pokeball Logo */}
            <svg className="pokeball-logo" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
              <circle cx="50" cy="50" r="45" fill="#ff5350" stroke="#2d3748" strokeWidth="8"/>
              <path d="M 5 50 A 45 45 0 0 0 95 50 Z" fill="#ffffff" stroke="#2d3748" strokeWidth="8" />
              <line x1="5" y1="50" x2="95" y2="50" stroke="#2d3748" strokeWidth="8" />
              <circle cx="50" cy="50" r="18" fill="#ffffff" stroke="#2d3748" strokeWidth="8"/>
              <circle cx="50" cy="50" r="8" fill="#2d3748" />
            </svg>
            <span className="logo-text">Pokédex</span>
            <span className="logo-badge">Gen 1</span>
          </Link>

          {/* Navigation Links */}
          <nav className="header-nav">
            <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Home
            </NavLink>
            <NavLink to="/favorites" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Favorites
              {favCount > 0 && <span className="fav-badge">{favCount}</span>}
            </NavLink>
          </nav>
        </header>

        {/* Dynamic Route Display */}
        <main>
          <Routes>
            <Route path="/" element={<PokedexHome />} />
            <Route path="/pokemon/:name" element={<PokemonDetail />} />
            <Route path="/favorites" element={<Favorites />} />
          </Routes>
        </main>

        {/* Persistent Application Footer */}
        <footer className="app-footer">
          <p>© {new Date().getFullYear()} Pokédex. Designed with passion for Pokémon Trainers.</p>
          <p style={{ fontSize: '12px', marginTop: '4px', opacity: 0.8 }}>
            Data sourced live from <a href="https://pokeapi.co/" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline', color: 'var(--secondary)' }}>PokeAPI</a>.
          </p>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;
