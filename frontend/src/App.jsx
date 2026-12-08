import { useEffect, useState } from 'react'
import './App.css'

import {
  getTasks,
  createTask,
  updateTaskStatus,
  deleteTask,
} from './services/taskService'

const statusLabels = {
  new: 'Новая',
  in_progress: 'В процессе',
  done: 'Выполнена',
}

function App() {
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadTasks() {
      try {
        const data = await getTasks()
        setTasks(data)
      } catch (error) {
        setError(error.message)
      } finally {
        setLoading(false)
      }
    }

    loadTasks()
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()

    if (!title.trim()) return

    setError('')

    try {
      const newTask = await createTask({
        title: title.trim(),
        description: description.trim(),
      })

      setTasks((currentTasks) => [newTask, ...currentTasks])
      setTitle('')
      setDescription('')
    } catch (error) {
      setError(error.message)
    }
  }

  async function handleStatusChange(taskId, newStatus) {
    setError('')

    try {
      await updateTaskStatus(taskId, newStatus)

      setTasks((currentTasks) =>
        currentTasks.map((task) =>
          task.id === taskId
            ? { ...task, status: newStatus }
            : task
        )
      )
    } catch (error) {
      setError(error.message)
    }
  }

  async function handleDelete(taskId) {
    setError('')

    try {
      await deleteTask(taskId)

      setTasks((currentTasks) =>
        currentTasks.filter((task) => task.id !== taskId)
      )
    } catch (error) {
      setError(error.message)
    }
  }

  const completedTasks = tasks.filter(
    (task) => task.status === 'done'
  ).length

  return (
    <main className="app">
      <header className="header">
        <div>
          <p className="eyebrow">PERSONAL WORKSPACE</p>
          <h1>AI Task Manager</h1>
          <p className="subtitle">
            Организуй задачи и следи за своим прогрессом.
          </p>
        </div>

        <div className="progress-card">
          <span>Выполнено задач</span>
          <strong>{completedTasks} / {tasks.length}</strong>
        </div>
      </header>

      <section className="form-card">
        <h2>Новая задача</h2>

        <form onSubmit={handleSubmit}>
          <label htmlFor="task-title">Название задачи</label>
          <input
            id="task-title"
            type="text"
            placeholder="Например, изучить JavaScript"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
          />

          <label htmlFor="task-description">Описание</label>
          <textarea
            id="task-description"
            placeholder="Добавь подробности о задаче..."
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows="3"
          />

          <button className="add-button" type="submit">
            + Добавить задачу
          </button>
        </form>
      </section>

      <section className="tasks-section">
        <div className="section-heading">
          <div>
            <h2>Мои задачи</h2>
            <p>Всего задач: {tasks.length}</p>
          </div>
        </div>

        {error && (
          <div className="empty-state">
            <p>Ошибка: {error}</p>
          </div>
        )}

        {loading ? (
          <div className="empty-state">
            <p>Загрузка задач...</p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <h3>Пока нет задач</h3>
            <p>Добавь свою первую задачу выше.</p>
          </div>
        ) : (
          <div className="task-list">
            {tasks.map((task) => (
              <article className="task-card" key={task.id}>
                <div className="task-info">
                  <h3>{task.title}</h3>
                  <p>{task.description || 'Без описания'}</p>

                  <span className={`status status-${task.status}`}>
                    {statusLabels[task.status]}
                  </span>
                </div>

                <div className="task-actions">
                  <label htmlFor={`status-${task.id}`}>
                    Статус
                  </label>

                  <select
                    id={`status-${task.id}`}
                    value={task.status}
                    onChange={(event) =>
                      handleStatusChange(task.id, event.target.value)
                    }
                  >
                    <option value="new">Новая</option>
                    <option value="in_progress">В процессе</option>
                    <option value="done">Выполнена</option>
                  </select>

                  <button
                    className="delete-button"
                    type="button"
                    onClick={() => handleDelete(task.id)}
                  >
                    Удалить
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default App
