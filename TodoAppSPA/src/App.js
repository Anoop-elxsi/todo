import React, { useEffect, useMemo, useState } from 'react';
import './App.css';

/**
 * Utility types
 */
const FILTERS = {
  all: () => true,
  active: (t) => !t.completed,
  completed: (t) => t.completed,
};

const FILTER_LABELS = {
  all: 'All',
  active: 'Active',
  completed: 'Completed',
};

const STORAGE_KEY = 'todoappspa.tasks.v1';
const THEME_KEY = 'todoappspa.theme.v1';

/**
 * Local storage helpers with safe JSON handling.
 */
function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota or serialization errors
  }
}

/**
 * Generate a reasonably unique id without external libs.
 */
function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Task item
 * { id: string, title: string, completed: boolean, createdAt: number }
 */

/*
// PUBLIC_INTERFACE
*/
function App() {
  /** Root application for the Todo SPA. Provides task CRUD, filtering, and persistence in Local Storage. */
  const [tasks, setTasks] = useState(() => loadFromStorage(STORAGE_KEY, []));
  const [filter, setFilter] = useState('all');
  const [theme, setTheme] = useState(() => loadFromStorage(THEME_KEY, 'light'));

  useEffect(() => {
    saveToStorage(STORAGE_KEY, tasks);
  }, [tasks]);

  useEffect(() => {
    saveToStorage(THEME_KEY, theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const filteredTasks = useMemo(() => {
    const predicate = FILTERS[filter] || FILTERS.all;
    return tasks.filter(predicate);
  }, [tasks, filter]);

  // PUBLIC_INTERFACE
  const addTask = (title) => {
    /** Add a new task with the provided title. */
    const trimmed = title.trim();
    if (!trimmed) return;
    setTasks((prev) => [
      { id: uid(), title: trimmed, completed: false, createdAt: Date.now() },
      ...prev,
    ]);
  };

  // PUBLIC_INTERFACE
  const updateTask = (id, newTitle) => {
    /** Update the title of an existing task. */
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, title: newTitle.trim() || t.title } : t)),
    );
  };

  // PUBLIC_INTERFACE
  const deleteTask = (id) => {
    /** Delete a task by id. */
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  // PUBLIC_INTERFACE
  const toggleTask = (id) => {
    /** Toggle completion status of a task. */
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };

  // PUBLIC_INTERFACE
  const clearCompleted = () => {
    /** Remove all completed tasks. */
    setTasks((prev) => prev.filter((t) => !t.completed));
  };

  // PUBLIC_INTERFACE
  const toggleTheme = () => {
    /** Toggle between light and dark themes. */
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const activeCount = tasks.filter(FILTERS.active).length;
  const completedCount = tasks.filter(FILTERS.completed).length;

  return (
    <div className="app-root">
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className="topbar" role="banner">
        <h1 className="app-title">TodoAppSPA</h1>
        <div className="topbar-actions">
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
      </header>

      <main id="main" className="container" role="main">
        <section aria-labelledby="add-task-title" className="card">
          <h2 id="add-task-title" className="section-title">
            Add a task
          </h2>
          <AddTaskForm onAdd={addTask} />
        </section>

        <section aria-labelledby="filter-title" className="card">
          <h2 id="filter-title" className="section-title">
            Filter
          </h2>
          <Filters current={filter} onChange={setFilter} counts={{ active: activeCount, completed: completedCount, all: tasks.length }} />
        </section>

        <section aria-labelledby="tasks-title" className="card">
          <div className="section-header">
            <h2 id="tasks-title" className="section-title">
              Tasks
            </h2>
            <span className="meta">
              {activeCount} active • {completedCount} completed
            </span>
          </div>

          <TaskList
            tasks={filteredTasks}
            onToggle={toggleTask}
            onDelete={deleteTask}
            onUpdate={updateTask}
          />

          <div className="toolbar">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setFilter('all')}
              aria-pressed={filter === 'all'}
            >
              Show All
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setFilter('active')}
              aria-pressed={filter === 'active'}
            >
              Show Active
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setFilter('completed')}
              aria-pressed={filter === 'completed'}
            >
              Show Completed
            </button>
            <div className="spacer" />
            <button
              type="button"
              className="btn btn-danger"
              onClick={clearCompleted}
              disabled={completedCount === 0}
            >
              Clear Completed
            </button>
          </div>
        </section>
      </main>

      <footer className="footer" role="contentinfo">
        <p className="muted">Data is stored locally in your browser. No sign-in required.</p>
      </footer>
    </div>
  );
}

/*
// PUBLIC_INTERFACE
*/
function ThemeToggle({ theme, onToggle }) {
  /** Accessible theme toggle control. */
  return (
    <button
      type="button"
      className="btn btn-ghost"
      onClick={onToggle}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
    </button>
  );
}

/*
// PUBLIC_INTERFACE
*/
function AddTaskForm({ onAdd }) {
  /** Form to add new tasks with keyboard and screen reader support. */
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  const onSubmit = (e) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) {
      setError('Please enter a task title.');
      return;
    }
    onAdd(trimmed);
    setValue('');
    setError('');
  };

  return (
    <form onSubmit={onSubmit} noValidate className="add-form">
      <div className="input-group">
        <label htmlFor="new-task" className="sr-only">
          Task title
        </label>
        <input
          id="new-task"
          type="text"
          className="input"
          placeholder="What needs to be done?"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? 'new-task-error' : undefined}
        />
        <button type="submit" className="btn btn-primary" aria-label="Add task">
          Add
        </button>
      </div>
      {error && (
        <p id="new-task-error" className="error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

/*
// PUBLIC_INTERFACE
*/
function Filters({ current, onChange, counts }) {
  /** Buttons to filter tasks. */
  return (
    <div className="filters" role="group" aria-label="Filter tasks">
      {Object.keys(FILTER_LABELS).map((key) => (
        <button
          key={key}
          type="button"
          className={`chip ${current === key ? 'chip-active' : ''}`}
          onClick={() => onChange(key)}
          aria-pressed={current === key}
        >
          {FILTER_LABELS[key]} {typeof counts[key] === 'number' ? `(${counts[key]})` : ''}
        </button>
      ))}
    </div>
  );
}

/*
// PUBLIC_INTERFACE
*/
function TaskList({ tasks, onToggle, onDelete, onUpdate }) {
  /** Renders the list of tasks, supports editing inline. */
  if (tasks.length === 0) {
    return <p className="empty">No tasks to show.</p>;
  }

  return (
    <ul className="task-list" role="list">
      {tasks.map((t) => (
        <TaskItem
          key={t.id}
          task={t}
          onToggle={() => onToggle(t.id)}
          onDelete={() => onDelete(t.id)}
          onUpdate={(title) => onUpdate(t.id, title)}
        />
      ))}
    </ul>
  );
}

/*
// PUBLIC_INTERFACE
*/
function TaskItem({ task, onToggle, onDelete, onUpdate }) {
  /** Single task row supporting toggle, edit and delete. */
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);

  useEffect(() => {
    setDraft(task.title);
  }, [task.title]);

  const submitEdit = () => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== task.title) {
      onUpdate(trimmed);
    }
    setIsEditing(false);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter') {
      submitEdit();
    } else if (e.key === 'Escape') {
      setDraft(task.title);
      setIsEditing(false);
    }
  };

  return (
    <li className="task" role="listitem">
      <div className="task-left">
        <input
          id={`toggle-${task.id}`}
          type="checkbox"
          checked={task.completed}
          onChange={onToggle}
          className="checkbox"
          aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
        />
        {isEditing ? (
          <input
            className="task-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            onBlur={submitEdit}
            autoFocus
            aria-label="Edit task title"
          />
        ) : (
          <label
            htmlFor={`toggle-${task.id}`}
            className={`task-title ${task.completed ? 'completed' : ''}`}
            tabIndex={0}
            onDoubleClick={() => setIsEditing(true)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setIsEditing(true);
            }}
          >
            {task.title}
          </label>
        )}
      </div>
      <div className="task-actions">
        {!isEditing && (
          <button
            type="button"
            className="icon-btn"
            onClick={() => setIsEditing(true)}
            aria-label={`Edit ${task.title}`}
            title="Edit"
          >
            ✏️
          </button>
        )}
        <button
          type="button"
          className="icon-btn danger"
          onClick={onDelete}
          aria-label={`Delete ${task.title}`}
          title="Delete"
        >
          🗑️
        </button>
      </div>
    </li>
  );
}

export default App;
