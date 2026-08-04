import { useState, useCallback, useEffect } from 'react';

export function useTasks(token) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  });

  // Fetch all tasks for the current user
  const fetchTasks = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/tasks', { headers: authHeaders() });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load tasks');
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Auto-fetch when token changes
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Create a new task
  const createTask = useCallback(async ({ title, description, priority, due_date }) => {
    setError(null);
    try {
      const res = await fetch('/tasks', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ title, description, priority, due_date }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create task');
      setTasks(prev => [data, ...prev]);
      return data;
    } catch (err) {
      setError(err.message);
      return null;
    }
  }, [token]);

  // Toggle task completed status
  const toggleTask = useCallback(async (id, currentCompleted) => {
    // Optimistic update
    setTasks(prev =>
      prev.map(t => t.id === id ? { ...t, completed: !currentCompleted } : t)
    );
    try {
      const res = await fetch(`/tasks/${id}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ completed: !currentCompleted }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update task');
      setTasks(prev => prev.map(t => t.id === id ? data : t));
    } catch (err) {
      // Revert on error
      setTasks(prev =>
        prev.map(t => t.id === id ? { ...t, completed: currentCompleted } : t)
      );
      setError(err.message);
    }
  }, [token]);

  // Delete a task
  const deleteTask = useCallback(async (id) => {
    // Optimistic update
    setTasks(prev => prev.filter(t => t.id !== id));
    try {
      const res = await fetch(`/tasks/${id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to delete task');
      }
    } catch (err) {
      // Re-fetch to restore if failed
      fetchTasks();
      setError(err.message);
    }
  }, [token, fetchTasks]);

  const clearError = useCallback(() => setError(null), []);

  return {
    tasks,
    loading,
    error,
    createTask,
    toggleTask,
    deleteTask,
    refetch: fetchTasks,
    clearError,
  };
}
