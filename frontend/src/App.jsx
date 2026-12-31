import { createBrowserRouter, Navigate, Outlet, RouterProvider, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth.jsx'
import AuthPage from './pages/AuthPage.jsx'
import Dashboard from './pages/Dashboard.jsx'
import EditorPage from './pages/EditorPage.jsx'
import NotFound from './pages/NotFound.jsx'

function Protected() {
  const { user, loading, error, retry } = useAuth()
  const location = useLocation()

  if (loading) return <p className="page-message">Loading…</p>
  if (error) {
    return (
      <div className="page-message">
        <p>{error}</p>
        <button className="button" onClick={retry}>Try again</button>
      </div>
    )
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}

// Login and signup: someone already logged in goes straight to their page
function GuestOnly() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <p className="page-message">Loading…</p>
  if (user) return <Navigate to={location.state?.from || '/'} replace />
  return <Outlet />
}

const router = createBrowserRouter([
  {
    element: <GuestOnly />,
    children: [
      { path: '/login', element: <AuthPage key="login" mode="login" /> },
      { path: '/signup', element: <AuthPage key="signup" mode="signup" /> },
    ],
  },
  {
    element: <Protected />,
    children: [
      { path: '/', element: <Dashboard /> },
      { path: '/projects/:id', element: <EditorPage /> },
    ],
  },
  { path: '*', element: <NotFound /> },
])

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  )
}
