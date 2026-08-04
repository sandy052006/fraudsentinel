import React, { useState, useMemo } from 'react';
import TaskCard from './TaskCard.jsx';
import { useTasks } from '../hooks/useTasks.js';

const FILTERS = ['all', 'active', 'completed'];
const PRIORITIES = ['all', 'high', 'medium', 'low'];
const PRIORITY_LABELS = { all: 'All Priorities', high: '🔴 High', medium: '🟡 Medium', low: '🟢 Low' };

export default function TaskDashboard({ username, token, onLogout }) {
  const { tasks, loading, error, createTask, toggleTask, deleteTask, clearError } = useTasks(token);

  // Filter state
  const [filter, setFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [search, setSearch] = useState('');

  // Create form state
  const [formOpen, setFormOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState(null);

  // Derived stats
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const active = total - completed;
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Filtered task list
  const filtered = useMemo(() => {
    return tasks.filter(t => {
      const matchFilter =
        filter === 'all' ||
        (filter === 'active' && !t.completed) ||
        (filter === 'completed' && t.completed);
      const matchPriority = priorityFilter === 'all' || t.priority === priorityFilter;
      const matchSearch = !search || t.title.toLowerCase().includes(search.toLowerCase()) ||
        (t.description || '').toLowerCase().includes(search.toLowerCase());
      return matchFilter && matchPriority && matchSearch;
    });
  }, [tasks, filter, priorityFilter, search]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) { setFormError('Task title is required'); return; }
    setCreating(true);
    setFormError(null);
    const result = await createTask({ title, description, priority, due_date: dueDate || null });
    if (result) {
      setTitle(''); setDescription(''); setPriority('medium'); setDueDate('');
      setFormOpen(false);
    } else {
      setFormError(error || 'Failed to create task');
    }
    setCreating(false);
  };

  const cancelCreate = () => {
    setFormOpen(false);
    setTitle(''); setDescription(''); setPriority('medium'); setDueDate('');
    setFormError(null);
  };

  return (
    <div className="tf-root">
      {/* ── Header ── */}
      <header className="tf-header">
        <div className="tf-header__brand">
          <div className="tf-logo-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="18" height="18" rx="5" fill="url(#tfg)" opacity="0.2"/>
              <path d="M7 12l3 3 7-7" stroke="url(#tfg)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <defs>
                <linearGradient id="tfg" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#6e6cff"/>
                  <stop offset="1" stopColor="#00d4aa"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <span className="tf-header__title">TaskFlow</span>
        </div>

        <div className="tf-header__center">
          <div className="tf-search-wrap">
            <span className="tf-search-icon" aria-hidden="true">🔍</span>
            <input
              id="task-search"
              className="tf-search"
              type="search"
              placeholder="Search tasks…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              aria-label="Search tasks"
            />
          </div>
        </div>

        <div className="tf-header__right">
          <div className="tf-user-badge">
            <span className="tf-user-badge__avatar" aria-hidden="true">
              {username.charAt(0).toUpperCase()}
            </span>
            <span className="tf-user-badge__name">{username}</span>
          </div>
          <button id="logout-btn" className="tf-logout-btn" onClick={onLogout} title="Log out">
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M6 2H3a1 1 0 00-1 1v10a1 1 0 001 1h3M10 11l4-4-4-4M14 7H6"
                stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Logout
          </button>
        </div>
      </header>

      {/* ── Main ── */}
      <main className="tf-main">
        {/* Stats row */}
        <section className="tf-stats" aria-label="Task statistics">
          <div className="tf-stat-card">
            <span className="tf-stat-card__value">{total}</span>
            <span className="tf-stat-card__label">Total Tasks</span>
          </div>
          <div className="tf-stat-card tf-stat-card--active">
            <span className="tf-stat-card__value">{active}</span>
            <span className="tf-stat-card__label">Active</span>
          </div>
          <div className="tf-stat-card tf-stat-card--done">
            <span className="tf-stat-card__value">{completed}</span>
            <span className="tf-stat-card__label">Completed</span>
          </div>
          <div className="tf-stat-card tf-stat-card--progress">
            <div className="tf-progress-ring" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
              <svg viewBox="0 0 36 36" aria-hidden="true">
                <circle cx="18" cy="18" r="14" fill="none" stroke="rgba(110,108,255,0.15)" strokeWidth="3"/>
                <circle cx="18" cy="18" r="14" fill="none" stroke="url(#pg)" strokeWidth="3"
                  strokeDasharray={`${progress * 0.879} 87.9`}
                  strokeDashoffset="22"
                  strokeLinecap="round"
                  transform="rotate(-90 18 18)"
                />
                <defs>
                  <linearGradient id="pg" x1="0" y1="0" x2="1" y2="1">
                    <stop stopColor="#6e6cff"/>
                    <stop offset="1" stopColor="#00d4aa"/>
                  </linearGradient>
                </defs>
              </svg>
              <span className="tf-progress-ring__pct">{progress}%</span>
            </div>
            <span className="tf-stat-card__label">Done</span>
          </div>
        </section>

        {/* Error banner */}
        {error && (
          <div className="tf-error-banner" role="alert">
            ⚠️ {error}
            <button onClick={clearError} className="tf-error-banner__close" aria-label="Dismiss error">✕</button>
          </div>
        )}

        {/* Create task area */}
        <section className="tf-create-section">
          {!formOpen ? (
            <button id="new-task-btn" className="tf-new-task-btn" onClick={() => setFormOpen(true)}>
              <span className="tf-new-task-btn__icon" aria-hidden="true">＋</span>
              Add a new task
            </button>
          ) : (
            <form className="tf-create-form" onSubmit={handleCreate} noValidate id="create-task-form">
              <h2 className="tf-create-form__title">New Task</h2>

              <div className="tf-form-row">
                <div className="tf-form-field tf-form-field--wide">
                  <label className="tf-form-label" htmlFor="task-title">Title *</label>
                  <input
                    id="task-title"
                    className="tf-form-input"
                    type="text"
                    placeholder="What needs to be done?"
                    value={title}
                    onChange={e => { setTitle(e.target.value); setFormError(null); }}
                    required
                    autoFocus
                    maxLength={200}
                  />
                </div>
              </div>

              <div className="tf-form-row">
                <div className="tf-form-field tf-form-field--wide">
                  <label className="tf-form-label" htmlFor="task-description">Description</label>
                  <textarea
                    id="task-description"
                    className="tf-form-input tf-form-textarea"
                    placeholder="Optional details…"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    rows={2}
                    maxLength={500}
                  />
                </div>
              </div>

              <div className="tf-form-row tf-form-row--split">
                <div className="tf-form-field">
                  <label className="tf-form-label" htmlFor="task-priority">Priority</label>
                  <select
                    id="task-priority"
                    className="tf-form-input tf-form-select"
                    value={priority}
                    onChange={e => setPriority(e.target.value)}
                  >
                    <option value="high">🔴 High</option>
                    <option value="medium">🟡 Medium</option>
                    <option value="low">🟢 Low</option>
                  </select>
                </div>
                <div className="tf-form-field">
                  <label className="tf-form-label" htmlFor="task-due">Due Date</label>
                  <input
                    id="task-due"
                    className="tf-form-input"
                    type="date"
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>

              {formError && (
                <div className="tf-form-error" role="alert">{formError}</div>
              )}

              <div className="tf-form-actions">
                <button type="button" className="tf-btn tf-btn--ghost" onClick={cancelCreate}>
                  Cancel
                </button>
                <button id="create-task-submit" type="submit" className="tf-btn tf-btn--primary" disabled={creating || !title.trim()}>
                  {creating ? <span className="tf-btn-spinner" aria-hidden="true"/> : '＋'}
                  {creating ? 'Creating…' : 'Create Task'}
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Filters */}
        <section className="tf-filters" aria-label="Filter tasks">
          <div className="tf-filter-tabs" role="tablist">
            {FILTERS.map(f => (
              <button
                key={f}
                id={`filter-${f}`}
                role="tab"
                aria-selected={filter === f}
                className={`tf-filter-tab ${filter === f ? 'tf-filter-tab--active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f === 'all' ? `All (${total})` : f === 'active' ? `Active (${active})` : `Done (${completed})`}
              </button>
            ))}
          </div>
          <select
            id="priority-filter"
            className="tf-priority-select"
            value={priorityFilter}
            onChange={e => setPriorityFilter(e.target.value)}
            aria-label="Filter by priority"
          >
            {PRIORITIES.map(p => (
              <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>
            ))}
          </select>
        </section>

        {/* Task list */}
        <section className="tf-task-list" aria-label="Task list" aria-live="polite">
          {loading ? (
            <div className="tf-loading">
              <div className="tf-loading__spinner" aria-hidden="true"/>
              <span>Loading your tasks…</span>
            </div>
          ) : filtered.length === 0 ? (
            <div className="tf-empty">
              <div className="tf-empty__icon" aria-hidden="true">
                {search ? '🔍' : filter === 'completed' ? '🏆' : '✨'}
              </div>
              <p className="tf-empty__title">
                {search ? 'No tasks match your search' :
                  filter === 'completed' ? 'No completed tasks yet' :
                  filter === 'active' ? 'No active tasks — all done!' :
                  'No tasks yet. Add one above!'}
              </p>
              {!search && filter === 'all' && (
                <button className="tf-btn tf-btn--primary tf-empty__cta" onClick={() => setFormOpen(true)}>
                  Create your first task
                </button>
              )}
            </div>
          ) : (
            filtered.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={toggleTask}
                onDelete={deleteTask}
              />
            ))
          )}
        </section>
      </main>

      <footer className="tf-footer">
        <span>TaskFlow · {username} · {total} tasks · {completed} completed</span>
      </footer>
    </div>
  );
}
