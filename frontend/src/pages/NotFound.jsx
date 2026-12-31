import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="page-message">
      <h1>Page not found</h1>
      <Link to="/">Go to your projects</Link>
    </div>
  )
}
