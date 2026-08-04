import React, { useState } from 'react';

export default function Login({ onLogin, onRegister, loading, error, clearError }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSwitch = (m) => {
    setMode(m);
    clearError();
    setUsername('');
    setPassword('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mode === 'login') {
      await onLogin(username, password);
    } else {
      await onRegister(username, password);
    }
  };

  return (
    <div className="auth-root">
      {/* Background glow orbs */}
      <div className="auth-orb auth-orb--1" aria-hidden="true" />
      <div className="auth-orb auth-orb--2" aria-hidden="true" />

      <div className="auth-card" role="main">
        {/* Logo */}
        <div className="auth-logo" aria-label="TaskFlow logo">
          <div className="auth-logo__icon">
            <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <rect x="4" y="4" width="24" height="24" rx="6" fill="url(#lg)" opacity="0.15"/>
              <path d="M10 16l4 4 8-8" stroke="url(#lg)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              <defs>
                <linearGradient id="lg" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#6e6cff"/>
                  <stop offset="1" stopColor="#00d4aa"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div>
            <h1 className="auth-logo__name">TaskFlow</h1>
            <p className="auth-logo__tagline">Your tasks, beautifully managed</p>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="auth-tabs" role="tablist">
          <button
            id="tab-login"
            role="tab"
            aria-selected={mode === 'login'}
            className={`auth-tab ${mode === 'login' ? 'auth-tab--active' : ''}`}
            onClick={() => handleSwitch('login')}
          >
            Sign In
          </button>
          <button
            id="tab-register"
            role="tab"
            aria-selected={mode === 'register'}
            className={`auth-tab ${mode === 'register' ? 'auth-tab--active' : ''}`}
            onClick={() => handleSwitch('register')}
          >
            Create Account
          </button>
        </div>

        {/* Form */}
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label className="auth-label" htmlFor="auth-username">Username</label>
            <div className="auth-input-wrap">
              <span className="auth-input-icon" aria-hidden="true">👤</span>
              <input
                id="auth-username"
                className="auth-input"
                type="text"
                placeholder={mode === 'register' ? 'Choose a username (3+ chars)' : 'Enter your username'}
                value={username}
                onChange={e => { setUsername(e.target.value); clearError(); }}
                required
                autoFocus
                autoComplete="username"
              />
            </div>
          </div>

          <div className="auth-field">
            <label className="auth-label" htmlFor="auth-password">Password</label>
            <div className="auth-input-wrap">
              <span className="auth-input-icon" aria-hidden="true">🔒</span>
              <input
                id="auth-password"
                className="auth-input"
                type={showPassword ? 'text' : 'password'}
                placeholder={mode === 'register' ? 'Choose a password (6+ chars)' : 'Enter your password'}
                value={password}
                onChange={e => { setPassword(e.target.value); clearError(); }}
                required
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
              <button
                type="button"
                className="auth-eye"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword(v => !v)}
              >
                {showPassword ? '🙈' : '👁'}
              </button>
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="auth-error" role="alert" id="auth-error-msg">
              ⚠️ {error}
            </div>
          )}

          <button
            id="auth-submit"
            className="auth-btn"
            type="submit"
            disabled={loading || !username || !password}
          >
            {loading ? (
              <span className="auth-btn__spinner" aria-hidden="true" />
            ) : null}
            {loading
              ? (mode === 'login' ? 'Signing in…' : 'Creating account…')
              : (mode === 'login' ? 'Sign In' : 'Create Account')}
          </button>
        </form>

        <p className="auth-footer-note">
          {mode === 'login'
            ? "Don't have an account? "
            : 'Already have an account? '}
          <button
            className="auth-link"
            onClick={() => handleSwitch(mode === 'login' ? 'register' : 'login')}
            type="button"
          >
            {mode === 'login' ? 'Create one' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  );
}
