const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'
const TOKEN_KEY = 'codefile_token'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token)
export const clearToken = () => localStorage.removeItem(TOKEN_KEY)

// Sends a request to the backend. Throws an Error whose message can be shown
// to the user; error.status is the HTTP code, or 0 if the server didn't answer.
export async function api(path, { method = 'GET', body } = {}) {
  const token = getToken()
  let response
  let data
  try {
    response = await fetch(API_URL + path, {
      method,
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    })
    data = await response.json()
  } catch {
    const error = new Error("Can't reach the server. Check that it is running and try again.")
    error.status = 0
    throw error
  }

  if (!response.ok) {
    // The token expired or was rejected: tell AuthProvider to log out
    if (response.status === 401 && token) {
      window.dispatchEvent(new Event('session-expired'))
    }
    const error = new Error(data.msg || 'Something went wrong')
    error.status = response.status
    throw error
  }
  return data
}
