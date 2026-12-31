import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, clearToken, getToken, setToken } from './api.js'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(getToken()))
  const [error, setError] = useState('')

  const logout = useCallback(() => {
    clearToken()
    setUser(null)
  }, [])

  // After a page refresh, use the saved token to find out who is logged in
  const loadUser = useCallback(async () => {
    if (!getToken()) return
    setLoading(true)
    setError('')
    try {
      setUser((await api('/me')).user)
    } catch (err) {
      if (err.status !== 401) setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    window.addEventListener('session-expired', logout)
    loadUser()
    return () => window.removeEventListener('session-expired', logout)
  }, [logout, loadUser])

  const login = async (email, password) => {
    clearToken()
    const data = await api('/login', { method: 'POST', body: { email, password } })
    setToken(data.token)
    setUser(data.user)
  }

  const signup = async (fullName, email, password) => {
    clearToken()
    await api('/signup', { method: 'POST', body: { fullName, email, password } })
    await login(email, password)
  }

  return (
    <AuthContext.Provider value={{ user, loading, error, retry: loadUser, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
