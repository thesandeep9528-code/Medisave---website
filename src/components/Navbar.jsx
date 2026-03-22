import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { Pill, Sun, Moon, MapPin, Search, Menu, X, LogIn, LogOut, User } from 'lucide-react';
import './Navbar.css';

export default function Navbar() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [session, setSession] = useState(null);
  const [mockUser, setMockUser] = useState(localStorage.getItem('mock_user'));
  const navigate = useNavigate();

  useEffect(() => {
    // Dark mode detection
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setIsDarkMode(true);
      document.body.classList.add('dark-theme');
    }

    // Supabase session handling
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    if (!isDarkMode) {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
  };

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  const handleLogout = async () => {
    // Instead of instakill, route them to the Auth Dashboard for forced password verification
    navigate('/auth');
    setIsMenuOpen(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search/${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setIsMenuOpen(false);
    }
  };

  const isLoggedIn = session || mockUser;

  return (
    <nav className="navbar">
      <div className="container nav-content">
        <Link to="/" className="brand" onClick={() => setIsMenuOpen(false)}>
          <Pill className="brand-icon" size={28} />
          <span className="brand-text">MediSave</span>
        </Link>
        
        <div className="nav-actions">
          <form onSubmit={handleSearch} className="search-form">
            <input
              type="text"
              placeholder="Search medicines..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
            <button type="submit" className="search-button" aria-label="Search">
              <Search size={20} />
            </button>
          </form>

          <Link to="/locator" className="nav-link desktop-only" onClick={() => setIsMenuOpen(false)}>
            <MapPin size={18} style={{marginRight: '6px'}}/> Find Pharmacy
          </Link>

          <div className="nav-divider desktop-only"></div>

          {isLoggedIn ? (
            <>
              <Link to="/profile" className="nav-link desktop-only" onClick={() => setIsMenuOpen(false)}>
                <User size={18} style={{marginRight: '6px'}}/> Profile
              </Link>
              <button className="nav-link nav-auth-btn nav-logout" onClick={handleLogout}>
                <LogOut size={16} className="auth-icon" /> <span className="auth-text">Logout</span>
              </button>
            </>
          ) : (
            <Link to="/auth" className="nav-link nav-auth-btn" onClick={() => setIsMenuOpen(false)}>
              <LogIn size={16} className="auth-icon" /> <span className="auth-text">Sign In</span>
            </Link>
          )}
          
          <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle dark mode">
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          
          <button className="hamburger-btn" onClick={toggleMenu} aria-label="Toggle Menu">
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div className="mobile-menu">
          <div className="container menu-links">
            <Link to="/" className="nav-link" onClick={toggleMenu}>Home</Link>
            <Link to="/browse" className="nav-link" onClick={toggleMenu}>Browse Medicines</Link>
            <Link to="/locator" className="nav-link" onClick={toggleMenu}>Find Pharmacy</Link>
            <Link to="/how-it-works" className="nav-link" onClick={toggleMenu}>How it Works</Link>
            <Link to="/faq" className="nav-link" onClick={toggleMenu}>FAQ</Link>
          </div>
        </div>
      )}
    </nav>
  );
}
