import { useState } from 'react'
import './App.css'

const dateLabel = new Intl.DateTimeFormat('en', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
}).format(new Date())

function Header() {
  return (
    <header className="topbar">
      <a className="brand" href="#" aria-label="Daylist home">
        <span className="brand-mark" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        <span>daylist</span>
      </a>
      <div className="topbar-right">
        <span className="today-label">YOUR PERSONAL TASK SPACE</span>
        <div className="avatar" aria-label="Your profile">H</div>
      </div>
    </header>
  )
}

function TaskForm({ onAddTask }) {
  const [title, setTitle] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const trimmedTitle = title.trim()
    if (!trimmedTitle) return

    onAddTask(trimmedTitle)
    setTitle('')
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor="new-task">Add a task</label>
      <span className="form-plus" aria-hidden="true">+</span>
      <input
        id="new-task"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="What needs to get done?"
        maxLength={120}
      />
      <button type="submit" disabled={!title.trim()}>
        Add task <span aria-hidden="true">↗</span>
      </button>
    </form>
  )
}

function TaskItem({ task, selected, onSelect, onEdit, onDelete }) {
  const [isEditing, setIsEditing] = useState(false)
  const [draftTitle, setDraftTitle] = useState(task.title)

  function handleSave(event) {
    event.preventDefault()
    const trimmedTitle = draftTitle.trim()
    if (!trimmedTitle) return

    onEdit(task.id, trimmedTitle)
    setIsEditing(false)
  }

  function handleCancel() {
    setDraftTitle(task.title)
    setIsEditing(false)
  }

  return (
    <li className={`task-item${task.completed ? ' is-completed' : ''}${selected ? ' is-selected' : ''}`}>
      <button
        className={`task-check${selected ? ' selected' : ''}`}
        type="button"
        onClick={() => onSelect(task.id)}
        aria-label={`${selected ? 'Deselect' : 'Select'} ${task.title}`}
        aria-pressed={selected}
      >
        {selected && <span aria-hidden="true">✓</span>}
      </button>
      {isEditing ? (
        <form className="edit-task-form" onSubmit={handleSave}>
          <label className="sr-only" htmlFor={`edit-task-${task.id}`}>Edit task</label>
          <input
            id={`edit-task-${task.id}`}
            className="task-title-input"
            value={draftTitle}
            onChange={(event) => setDraftTitle(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') handleCancel()
            }}
            maxLength={120}
            autoFocus
          />
          <button className="task-action save-task" type="submit" disabled={!draftTitle.trim()} aria-label="Save task">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m5 12 4 4L19 6" />
            </svg>
          </button>
          <button className="task-action cancel-edit" type="button" onClick={handleCancel} aria-label="Cancel editing">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </form>
      ) : (
        <>
          <span className="task-title">{task.title}</span>
          <span className={`task-status${task.completed ? '' : ' pending'}`}>
            {task.completed ? 'Completed' : 'Pending'}
          </span>
          <div className="task-actions">
            <button
              className="task-action edit-task"
              type="button"
              onClick={() => {
                setDraftTitle(task.title)
                setIsEditing(true)
              }}
              aria-label={`Edit ${task.title}`}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m14 5 5 5M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" />
              </svg>
            </button>
            <button
              className="task-action delete-task"
              type="button"
              onClick={() => onDelete(task.id)}
              aria-label={`Delete ${task.title}`}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3" />
              </svg>
            </button>
          </div>
        </>
      )}
    </li>
  )
}

function TaskList({ tasks, selectedTaskIds, onSelect, onEdit, onDelete }) {
  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-icon" aria-hidden="true">✳</span>
        <h3>Nothing on this list</h3>
        <p>Add a task above and make today count.</p>
      </div>
    )
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          selected={selectedTaskIds.includes(task.id)}
          onSelect={onSelect}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  )
}

function App() {
  const [tasks, setTasks] = useState([])
  const [selectedTaskIds, setSelectedTaskIds] = useState([])
  const [filter, setFilter] = useState('all')
  const completedCount = tasks.filter((task) => task.completed).length
  const remainingCount = tasks.length - completedCount
  const selectedCount = tasks.filter((task) => selectedTaskIds.includes(task.id)).length
  const selectedTasks = tasks.filter((task) => selectedTaskIds.includes(task.id))
  const allTasksSelected = tasks.length > 0 && selectedCount === tasks.length
  const allSelectedCompleted = selectedCount > 0 && selectedTasks.every((task) => task.completed)
  const visibleTasks = tasks.filter((task) => {
    if (filter === 'pending') return !task.completed
    if (filter === 'completed') return task.completed
    return true
  })

  function addTask(title) {
    setTasks((currentTasks) => [
      { id: `${Date.now()}-${Math.random()}`, title, completed: false },
      ...currentTasks,
    ])
  }

  function toggleTaskSelection(taskId) {
    setSelectedTaskIds((currentIds) =>
      currentIds.includes(taskId)
        ? currentIds.filter((id) => id !== taskId)
        : [...currentIds, taskId],
    )
  }

  function toggleSelectAll() {
    setSelectedTaskIds(allTasksSelected ? [] : tasks.map((task) => task.id))
  }

  function toggleSelectedCompletion() {
    const selectedIds = new Set(selectedTaskIds)
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        selectedIds.has(task.id)
          ? { ...task, completed: !allSelectedCompleted }
          : task,
      ),
    )
  }

  function editTask(taskId, title) {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId ? { ...task, title } : task,
      ),
    )
  }

  function deleteTask(taskId) {
    setTasks((currentTasks) => currentTasks.filter((task) => task.id !== taskId))
    setSelectedTaskIds((currentIds) => currentIds.filter((id) => id !== taskId))
  }

  function deleteSelectedTasks() {
    const selectedIds = new Set(selectedTaskIds)
    setTasks((currentTasks) => currentTasks.filter((task) => !selectedIds.has(task.id)))
    setSelectedTaskIds([])
  }

  return (
    <div className="app-shell">
      <Header />
      <main className="main-content">
        <section className="welcome">
          <div className="date-label"><span aria-hidden="true">✳</span> {dateLabel}</div>
          <h1>A little progress<br />goes a <span>long way.</span></h1>
          <p>Keep your focus on what matters today.</p>
        </section>

        <section className="task-panel" aria-label="Task manager">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">YOUR DAY, IN ORDER</span>
              <h2>My tasks <span className="task-count">{tasks.length}</span></h2>
            </div>
            <div className="progress-note">
              <span className="progress-dot" />
              {remainingCount === 0
                ? 'All caught up'
                : `${remainingCount} ${remainingCount === 1 ? 'task' : 'tasks'} to go`}
            </div>
          </div>

          <TaskForm onAddTask={addTask} />

          <div className="list-toolbar">
            <div className="filter-tabs" role="group" aria-label="Filter tasks">
              {['all', 'pending', 'completed'].map((option) => (
                <button
                  className={filter === option ? 'filter-tab selected' : 'filter-tab'}
                  key={option}
                  type="button"
                  onClick={() => setFilter(option)}
                  aria-pressed={filter === option}
                >
                  {option[0].toUpperCase() + option.slice(1)}
                </button>
              ))}
            </div>
            <div className="list-toolbar-actions">
              <button
                className="select-all"
                type="button"
                onClick={toggleSelectAll}
                disabled={tasks.length === 0}
                aria-pressed={allTasksSelected}
                aria-label="Select all tasks"
              >
                <span className={`select-all-check${allTasksSelected ? ' checked' : ''}`} aria-hidden="true">
                  {allTasksSelected && '✓'}
                </span>
                Select all
              </button>
              {selectedCount > 0 && (
                <button
                  className="complete-selected"
                  type="button"
                  onClick={toggleSelectedCompletion}
                  aria-label={allSelectedCompleted ? 'Mark selected tasks active' : 'Complete selected tasks'}
                >
                  {allSelectedCompleted ? 'Mark active' : 'Complete task'}
                </button>
              )}
              {selectedCount > 0 && (
                <button className="delete-selected" type="button" onClick={deleteSelectedTasks}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3" />
                  </svg>
                  Delete selected ({selectedCount})
                </button>
              )}
              <span className="completion-label">{completedCount} completed</span>
            </div>
          </div>

          <TaskList
            tasks={visibleTasks}
            selectedTaskIds={selectedTaskIds}
            onSelect={toggleTaskSelection}
            onEdit={editTask}
            onDelete={deleteTask}
          />

          <footer className="panel-footer">
            <span><span className="footer-sparkle">✳</span> One thing at a time.</span>
            <span>{tasks.length === 0 ? 'Ready when you are' : `${tasks.length} ${tasks.length === 1 ? 'item' : 'items'} on your list`}</span>
          </footer>
        </section>
        <p className="page-note">MADE FOR YOUR EVERYDAY MOMENTUM</p>
      </main>
    </div>
  )
}

export default App
