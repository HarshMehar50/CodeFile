import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api.js'
import { useAuth } from '../auth.jsx'
import { languageInfo } from '../languages.js'
import Dialog from '../components/Dialog.jsx'

const formatDate = (value) =>
  new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })

export default function Dashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [projects, setProjects] = useState(null)
  const [languages, setLanguages] = useState([])
  const [error, setError] = useState('')
  const [dialog, setDialog] = useState(null) // { type: 'create' | 'rename' | 'delete', project }
  const [name, setName] = useState('')
  const [language, setLanguage] = useState('')

  const load = useCallback(async () => {
    setError('')
    try {
      const [projectData, languageData] = await Promise.all([api('/projects'), api('/languages')])
      setProjects(projectData.projects)
      setLanguages(languageData.languages)
    } catch (err) {
      setError(err.message)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const open = (type, project) => {
    setName(project?.name || '')
    setLanguage(languages[0]?.id || '')
    setDialog({ type, project })
  }
  const close = () => setDialog(null)

  const create = async () => {
    const { project } = await api('/projects', { method: 'POST', body: { name, language } })
    navigate(`/projects/${project.id}`)
  }

  const rename = async () => {
    const { project } = await api(`/projects/${dialog.project.id}`, { method: 'PATCH', body: { name } })
    setProjects((list) => [project, ...list.filter((p) => p.id !== project.id)])
    close()
  }

  const remove = async () => {
    await api(`/projects/${dialog.project.id}`, { method: 'DELETE' })
    setProjects((list) => list.filter((p) => p.id !== dialog.project.id))
    close()
  }

  const nameField = (
    <label>
      Project name
      <input value={name} onChange={(event) => setName(event.target.value)} maxLength={60} required autoFocus />
    </label>
  )

  return (
    <>
      <header className="topbar">
        <span className="brand">CodeFile</span>
        <span className="topbar-end">
          <span className="muted user-name">{user.fullName}</span>
          <button className="button" onClick={logout}>Log out</button>
        </span>
      </header>

      <main className="dashboard">
        <div className="dashboard-head">
          <h1>Your projects</h1>
          <button className="button primary" onClick={() => open('create')} disabled={!languages.length}>New project</button>
        </div>

        {error && (
          <p className="error" role="alert">
            {error} <button className="button" onClick={load}>Try again</button>
          </p>
        )}
        {!projects && !error && <p className="muted">Loading projects…</p>}
        {projects?.length === 0 && (
          <p className="empty">No projects yet. Create one, pick a language and start coding.</p>
        )}

        {projects?.length > 0 && (
          <ul className="projects">
            {projects.map((project) => {
              const info = languageInfo(project.language)
              return (
                <li key={project.id} style={{ '--lang': info.color }}>
                  <Link to={`/projects/${project.id}`}>
                    <strong>{project.name}</strong>
                    <span className="lang">{info.label}</span>
                    <time className="muted" dateTime={project.updatedAt}>Edited {formatDate(project.updatedAt)}</time>
                  </Link>
                  <div className="project-actions">
                    <button className="button" onClick={() => open('rename', project)} aria-label={`Rename ${project.name}`}>Rename</button>
                    <button className="button" onClick={() => open('delete', project)} aria-label={`Delete ${project.name}`}>Delete</button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </main>

      {dialog?.type === 'create' && (
        <Dialog title="New project" submitLabel="Create project" onSubmit={create} onClose={close}>
          {nameField}
          <label>
            Language
            <select value={language} onChange={(event) => setLanguage(event.target.value)}>
              {languages.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </label>
        </Dialog>
      )}
      {dialog?.type === 'rename' && (
        <Dialog title="Rename project" submitLabel="Rename" onSubmit={rename} onClose={close}>{nameField}</Dialog>
      )}
      {dialog?.type === 'delete' && (
        <Dialog title="Delete project?" submitLabel="Delete" danger onSubmit={remove} onClose={close}>
          <p>“{dialog.project.name}” and its code will be deleted permanently.</p>
        </Dialog>
      )}
    </>
  )
}
