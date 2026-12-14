const API_URL = import.meta.env.VITE_API_URL

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.message || 'Ошибка при обращении к серверу')
  }

  return data
}

export function getTasks() {
  return request('/tasks')
}

export function createTask(task) {
  return request('/tasks', {
    method: 'POST',
    body: JSON.stringify(task),
  })
}

export function updateTaskStatus(taskId, status) {
  return request(`/tasks/${taskId}`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  })
}

export function deleteTask(taskId) {
  return request(`/tasks/${taskId}`, {
    method: 'DELETE',
  })
}

export async function downloadTasksCsv() {
  const response = await fetch(`${API_URL}/tasks/export/csv`)

  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw new Error(data.message || 'Ошибка экспорта CSV')
  }

  const file = await response.blob()
  const downloadUrl = window.URL.createObjectURL(file)

  const link = document.createElement('a')
  link.href = downloadUrl

  const contentDisposition = response.headers.get('Content-Disposition')
  const fileNameMatch = contentDisposition?.match(/filename="?([^";]+)"?/)

  link.download = fileNameMatch?.[1] || 'tasks.csv'

  document.body.appendChild(link)
  link.click()
  link.remove()

  window.URL.revokeObjectURL(downloadUrl)
}
