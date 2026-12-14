import { useEffect, useState } from 'react'
import './App.css'

import {
  getTasks,
  createTask,
  updateTaskStatus,
  deleteTask,
  downloadTasksCsv,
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
  const [page, setPage] = useState('home')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [exporting, setExporting] = useState(false)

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
      setPage('list')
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

  async function handleDownloadCsv() {
  setError('')
  setExporting(true)

  try {
    await downloadTasksCsv()
  } catch (error) {
    setError(error.message)
  } finally {
    setExporting(false)
  }
}

  return (
    <main className="app">
      <header className="header">
        <h1>Task Manager</h1>
      </header>

      {page === 'home' && (
        <section className="home-section">
          <button
            className="navigation-button create-navigation"
            onClick={() => {
              setError('')
              setPage('create')
            }}
          >
            + Создание задачи
          </button>

          <button
            className="navigation-button list-navigation"
            onClick={() => {
              setError('')
              setPage('list')
            }}
          >
            Список задач
          </button>
          <button
           className="export-button"
           onClick={handleDownloadCsv}
           disabled={exporting}
          >
           {exporting ? 'Подготовка CSV...' : '↓ Скачать CSV'}
          </button>
        </section>
      )}

      {page === 'create' && (
        <section className="content-section">
          <button
            className="back-button"
            onClick={() => {
              setError('')
              setPage('home')
            }}
          >
            ← Назад
          </button>

          <h2>Создание задачи</h2>

          {error && <p className="error-message">{error}</p>}

          <form className="task-form" onSubmit={handleSubmit}>
            <label htmlFor="task-title">
              Название задачи
            </label>

            <input
              id="task-title"
              type="text"
              placeholder="Введите название задачи"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
            />

            <label htmlFor="task-description">
              Описание задачи
            </label>

            <textarea
              id="task-description"
              placeholder="Введите описание"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows="4"
            />

            <button className="add-button" type="submit">
              Создать задачу
            </button>
          </form>
        </section>
      )}

      {page === 'list' && (
        <section className="content-section">
          <button
            className="back-button"
            onClick={() => {
              setError('')
              setPage('home')
            }}
          >
            ← Назад
          </button>

          <h2>Список задач</h2>

          {error && <p className="error-message">{error}</p>}

          {loading ? (
            <p className="empty-state">Загрузка задач...</p>
          ) : tasks.length === 0 ? (
            <p className="empty-state">
              Пока нет задач. Создай свою первую задачу!
            </p>
          ) : (
            <div className="table-wrapper">
              <table className="tasks-table">
               <thead>
                 <tr>
                  <th>ID</th>
                  <th>Название</th>
                  <th>Описание</th>
                  <th>Статус</th>
                  <th>Действия</th>
                 </tr>
                </thead>

                <tbody>
                  {tasks.map((task) => (
                    <tr key={task.id}>
                      <td>{task.id}</td>
                      <td className="task-title">
                        {task.title}
                      </td>

                      <td>
                        {task.description || 'Без описания'}
                      </td>

                      <td>
                        <select
                          className={`status-select status-${task.status}`}
                          value={task.status}
                          onChange={(event) =>
                            handleStatusChange(
                              task.id,
                              event.target.value
                            )
                          }
                        >
                          <option value="new">Новая</option>
                          <option value="in_progress">В процессе</option>
                          <option value="done">Выполнена</option>
                        </select>
                      </td>

                      <td>
                        <button
                          className="delete-button"
                          onClick={() => handleDelete(task.id)}
                        >
                          Удалить
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </main>
  )
}

export default App
