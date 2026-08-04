import React from 'react';
import { useAuth } from './hooks/useAuth.js';
import Login from './components/Login.jsx';
import TaskDashboard from './components/TaskDashboard.jsx';

export default function App() {
  const { isAuthenticated, token, username, loading, error, login, register, logout, clearError } = useAuth();

  if (isAuthenticated) {
    return (
      <TaskDashboard
        username={username}
        token={token}
        onLogout={logout}
      />
    );
  }

  return (
    <Login
      onLogin={login}
      onRegister={register}
      loading={loading}
      error={error}
      clearError={clearError}
    />
  );
}
