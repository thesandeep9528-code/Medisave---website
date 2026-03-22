import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { Pill, Mail, Lock, User as UserIcon, AlertCircle, LogOut, Home } from 'lucide-react';
import './Auth.css';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [logoutPassword, setLogoutPassword] = useState('');
  const [logoutError, setLogoutError] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  
  const navigate = useNavigate();

  useEffect(() => {
    const checkUser = async () => {
      const mock = localStorage.getItem('mock_user');
      if (mock) {
        setCurrentUser(JSON.parse(mock));
        return;
      }
      // Check real Supabase Auth
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setCurrentUser({ email: session.user.email });
      }
    };
    checkUser();
  }, []);

  const handleSecureSignOut = async (e) => {
    e.preventDefault();
    setLogoutError(null);
    setIsLoggingOut(true);

    if (!logoutPassword) {
      setLogoutError("Password is strictly required to sign out.");
      setIsLoggingOut(false);
      return;
    }

    if (localStorage.getItem('mock_user')) {
      const savedPass = localStorage.getItem('mock_pass');
      if (savedPass && savedPass !== logoutPassword) {
        setLogoutError("Incorrect password. Sign out denied.");
        setIsLoggingOut(false);
        return;
      }
      localStorage.removeItem('mock_user');
      localStorage.removeItem('mock_pass');
      window.dispatchEvent(new Event('authChange'));
      setCurrentUser(null);
      navigate('/');
      return;
    }

    try {
      // Very secure: Prove password by re-authenticating against live remote server
      const { data, error } = await supabase.auth.signInWithPassword({
        email: currentUser.email,
        password: logoutPassword
      });

      if (error) {
        setLogoutError("Incorrect password. Sign out verification failed.");
        setIsLoggingOut(false);
        return;
      }

      // Password valid! Destroy session safely.
      await supabase.auth.signOut();
      setCurrentUser(null);
      navigate('/');
    } catch (err) {
      setLogoutError("An error occurred verifying your security details.");
      setIsLoggingOut(false);
    }
  };

  if (currentUser) {
    return (
      <div className="auth-page">
        <div className="auth-card" style={{ textAlign: 'center' }}>
          <div className="auth-logo-wrapper" style={{ background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(239, 68, 68, 0.2))' }}>
            <Lock size={40} color="#ef4444" />
          </div>
          <h2 style={{ marginBottom: '0.5rem', color: 'var(--text-primary)', fontSize: '2rem', fontWeight: '800' }}>Secure Sign Out</h2>
          <p style={{ marginBottom: '2.5rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
            You are logged in as <strong style={{ color: 'var(--text-primary)' }}>{currentUser.email}</strong>. Please verify your password to sign out entirely.
          </p>
          
          <form onSubmit={handleSecureSignOut} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', textAlign: 'left' }}>
            {logoutError && <div className="auth-alert error" style={{ marginBottom: '0' }}><AlertCircle size={18} /> <span>{logoutError}</span></div>}
            
            <div className="form-group">
              <label>Account Password</label>
              <div className="input-with-icon" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Lock size={18} className="input-icon" />
                <input 
                  type="password" 
                  placeholder="••••••••" 
                  value={logoutPassword}
                  onChange={(e) => setLogoutPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button 
              type="submit"
              className="btn-auth nav-logout" 
              disabled={isLoggingOut}
              style={{ background: '#ef4444', border: '1px solid #ef4444', color: 'white', marginTop: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
            >
              {isLoggingOut ? 'Verifying...' : <><LogOut size={18} /> Confirm Secure Sign Out</>}
            </button>

            <button 
              type="button"
              className="btn-auth" 
              onClick={() => navigate('/')} 
              style={{ background: 'transparent', border: '2px solid var(--border-color)', color: 'var(--text-secondary)', boxShadow: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
            >
              Cancel
            </button>
          </form>
        </div>
      </div>
    );
  }

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    // SMART MOCK LOGIN FALLBACK (If Supabase not yet configured via env)
    const isPlaceholder = import.meta.env.VITE_SUPABASE_URL?.includes('placeholder') || !import.meta.env.VITE_SUPABASE_URL;
    
    if (isPlaceholder) {
      setTimeout(() => {
        if (!isLogin && !fullName) {
          setError("Full Name is required for Registration.");
          setLoading(false);
          return;
        }
        if (password.length < 6) {
          setError("Password must be at least 6 characters.");
          setLoading(false);
          return;
        }
        
        if (isLogin) {
          localStorage.setItem('mock_user', JSON.stringify({ email, fullName: 'Demo User' }));
          localStorage.setItem('mock_pass', password);
          window.dispatchEvent(new Event('authChange'));
          navigate('/');
        } else {
          setMessage('Registration successful! You can now log in.');
          setIsLogin(true);
          setLoading(false);
        }
      }, 1000);
      return;
    }

    // REAL SUPABASE LOGIC
    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        navigate('/');
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
            }
          }
        });
        if (error) throw error;
        setMessage('Registration successful! Check your email or log in now.');
        setIsLogin(true);
      }
    } catch (err) {
      setError(err.message || 'An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo-wrapper">
            <Pill className="auth-logo" size={40} />
          </div>
          <h2>{isLogin ? 'Welcome Back' : 'Create an Account'}</h2>
          <p>{isLogin ? 'Log in to track your medicine savings.' : 'Join MediSave to start saving heavily on your prescriptions.'}</p>
        </div>

        {error && <div className="auth-alert error"><AlertCircle size={18} /> <span>{error}</span></div>}
        {message && <div className="auth-alert success"><AlertCircle size={18} /> <span>{message}</span></div>}

        <form className="auth-form" onSubmit={handleAuth}>
          {!isLogin && (
            <div className="form-group">
              <label>Full Name</label>
              <div className="input-with-icon">
                <UserIcon size={18} className="input-icon" />
                <input 
                  type="text" 
                  placeholder="John Doe" 
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required={!isLogin}
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label>Email Address</label>
            <div className="input-with-icon">
              <Mail size={18} className="input-icon" />
              <input 
                type="email" 
                placeholder="you@example.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Password</label>
            <div className="input-with-icon">
              <Lock size={18} className="input-icon" />
              <input 
                type="password" 
                placeholder="••••••••" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>
          </div>

          <button type="submit" className="btn-auth" disabled={loading}>
            {loading ? 'Please wait...' : (isLogin ? 'Sign In' : 'Create Account')}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button type="button" className="btn-toggle-auth" onClick={() => { setIsLogin(!isLogin); setError(null); setMessage(null); }}>
              {isLogin ? 'Sign up' : 'Log in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
