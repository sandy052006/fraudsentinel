import React, { useState } from 'react';

const PRIORITY_CONFIG = {
  high:   { label: 'High',   color: 'var(--accent-red)',    icon: '🔴' },
  medium: { label: 'Medium', color: 'var(--accent-orange)', icon: '🟡' },
  low:    { label: 'Low',    color: 'var(--accent-cyan)',   icon: '🟢' },
};

function formatDate(dateStr) {
  if (!dateStr) return null;
  const date = new Date(dateStr + 'T00:00:00');
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const diff = Math.floor((date - now) / (1000 * 60 * 60 * 24));
  if (diff < 0) return { label: `${Math.abs(diff)}d overdue`, overdue: true };
  if (diff === 0) return { label: 'Due today', today: true };
  if (diff === 1) return { label: 'Due tomorrow', soon: true };
  return { label: `Due in ${diff}d`, overdue: false };
}

export default function TaskCard({ task, onToggle, onDelete }) {
  const [deleting, setDeleting] = useState(false);
  const [toggling, setToggling] = useState(false);

  const priority = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium;
  const dateInfo = formatDate(task.due_date);

  const handleToggle = async () => {
    setToggling(true);
    await onToggle(task.id, task.completed);
    setToggling(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    await onDelete(task.id);
    // Component will unmount, no need to reset
  };

  return (
    <div className={`task-card ${task.completed ? 'task-card--completed' : ''} ${deleting ? 'task-card--deleting' : ''}`}>
      {/* Priority stripe */}
      <div className="task-card__stripe" style={{ background: priority.color }} />

      {/* Checkbox */}
      <button
        className={`task-check ${task.completed ? 'task-check--done' : ''} ${toggling ? 'task-check--spinning' : ''}`}
        onClick={handleToggle}
        aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
        id={`task-check-${task.id}`}
        disabled={toggling}
      >
        {task.completed && (
          <svg viewBox="0 0 12 10" fill="none" aria-hidden="true">
            <polyline points="1,5 4,8 11,1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </button>

      {/* Content */}
      <div className="task-card__content">
        <h3 className="task-card__title">{task.title}</h3>
        {task.description && (
          <p className="task-card__desc">{task.description}</p>
        )}
        <div className="task-card__meta">
          <span className="task-badge" style={{ '--badge-color': priority.color }}>
            {priority.icon} {priority.label}
          </span>
          {dateInfo && (
            <span className={`task-due ${dateInfo.overdue ? 'task-due--overdue' : ''} ${dateInfo.today ? 'task-due--today' : ''}`}>
              📅 {dateInfo.label}
            </span>
          )}
          <span className="task-card__time">
            {new Date(task.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        </div>
      </div>

      {/* Delete */}
      <button
        className="task-delete"
        onClick={handleDelete}
        aria-label="Delete task"
        id={`task-delete-${task.id}`}
        disabled={deleting}
        title="Delete task"
      >
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M2 4h12M5 4V2h6v2M6 7v5M10 7v5M3 4l1 10h8l1-10H3z"
            stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
    </div>
  );
}
