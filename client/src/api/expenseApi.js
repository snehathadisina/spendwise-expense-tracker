import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
})

export async function getExpenses(params = {}) {
  const { data } = await api.get('/expenses', { params })
  return data
}

export async function createExpense(expense) {
  const { data } = await api.post('/expenses', expense)
  return data
}

export async function updateExpense(id, expense) {
  const { data } = await api.put(`/expenses/${id}`, expense)
  return data
}

export async function deleteExpense(id) {
  const { data } = await api.delete(`/expenses/${id}`)
  return data
}

export async function getExpenseSummary(params = {}) {
  const { data } = await api.get('/expenses/summary', { params })
  return data
}

export function getApiErrorMessage(error) {
  const validationErrors = error.response?.data?.errors
  if (Array.isArray(validationErrors) && validationErrors.length > 0) {
    return validationErrors.join(', ')
  }
  return error.response?.data?.message || error.message || 'Something went wrong.'
}
