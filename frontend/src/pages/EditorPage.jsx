import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useBlocker, useParams } from 'react-router-dom'
import Editor from '@monaco-editor/react'
import { api } from '../api.js'
import { languageInfo } from '../languages.js'

export default function EditorPage() {
  const { id } = useParams()
  const [project, setProject] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [code, setCode] = useState('')
  const [savedCode, setSavedCode] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [input, setInput] = useState('')
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState(null) // what /run returned, or { error }

  const unsaved = project !== null && code !== savedCode

  useEffect(() => {
    let current = true
    setProject(null)
    setLoadError('')
    setResult(null)
    api(`/projects/${id}`)
      .then((data) => {
        if (!current) return
        setCode(data.project.code)
        setSavedCode(data.project.code)
        setProject(data.project)
      })
      .catch((err) => { if (current) setLoadError(err.message) })
    return () => { current = false }
  }, [id])

  const save = async () => {
    if (!unsaved || saving) return
    setSaving(true)
    setSaveError('')
    try {
      await api(`/projects/${id}`, { method: 'PATCH', body: { code } })
      setSavedCode(code) // what was sent, in case the user kept typing
    } catch (err) {
      setSaveError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const run = async () => {
    if (!project || running) return
    setRunning(true)
    setResult(null)
    try {
      const data = await api('/run', { method: 'POST', body: { language: project.language, code, input } })
      setResult(data.result)
    } catch (err) {
      setResult({ error: err.message })
    } finally {
      setRunning(false)
    }
  }

  // Ctrl+S saves and Ctrl+Enter runs. Listening in the capture phase gets the
  // keys before the editor does. The ref always holds the latest functions.
  const actions = useRef({})
  useEffect(() => { actions.current = { save, run } })
  useEffect(() => {
    const onKeyDown = (event) => {
      if (!event.ctrlKey && !event.metaKey) return
      const action = { s: 'save', enter: 'run' }[event.key.toLowerCase()]
      if (!action) return
      event.preventDefault()
      event.stopPropagation()
      actions.current[action]()
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [])

  // Warn before losing unsaved code: first closing the tab, then in-app links.
  // Being sent to /login after a session expires can't be cancelled usefully.
  useEffect(() => {
    if (!unsaved) return
    const warn = (event) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [unsaved])

  const blocker = useBlocker(useCallback(
    ({ nextLocation }) => unsaved && nextLocation.pathname !== '/login',
    [unsaved],
  ))
  useEffect(() => {
    if (blocker.state !== 'blocked') return
    if (window.confirm('You have unsaved changes. Leave without saving?')) blocker.proceed()
    else blocker.reset()
  }, [blocker])

  if (loadError) {
    return (
      <div className="page-message">
        <p>{loadError}</p>
        <Link to="/">Back to your projects</Link>
      </div>
    )
  }
  if (!project) return <p className="page-message">Loading project…</p>

  const info = languageInfo(project.language)

  return (
    <div className="workspace">
      <header className="topbar">
        <Link to="/" className="back">← Projects</Link>
        <h1 className="project-name">{project.name}</h1>
        <span className="lang" style={{ '--lang': info.color }}>{info.label}</span>
        <span className="topbar-end">
          <span className={saveError ? 'error' : 'muted'} role="status">
            {saveError || (saving ? 'Saving…' : unsaved ? 'Unsaved changes' : 'Saved')}
          </span>
          <button className="button" onClick={save} disabled={!unsaved || saving} title="Ctrl+S">Save</button>
          <button className="button primary" onClick={run} disabled={running} title="Ctrl+Enter">
            {running ? 'Running…' : 'Run'}
          </button>
        </span>
      </header>

      <div className="panes">
        <section className="editor-pane" aria-label="Code">
          <Editor
            theme="vs-dark"
            language={info.monaco}
            value={code}
            onChange={(value) => setCode(value ?? '')}
            loading={<span className="muted">Loading editor…</span>}
            options={{ fontSize: 14, minimap: { enabled: false }, automaticLayout: true, scrollBeyondLastLine: false }}
          />
        </section>

        <section className="side-pane">
          <label className="input-box">
            <span>Input</span>
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="If your program reads input, type all of it here before running"
              spellCheck={false}
            />
          </label>
          <div className="output-box">
            <div className="output-head">
              <h2>Output</h2>
              {result && !result.error && (
                <span className={result.success ? 'ok' : 'error'}>
                  {result.success ? 'Finished' : result.message
                    || (result.stage === 'compile' ? 'Compile error' : `Failed with exit code ${result.exitCode}`)}
                </span>
              )}
            </div>
            <pre aria-live="polite">
              {running && <span className="muted">Running…</span>}
              {!running && !result && <span className="muted">Press Run to see the output here.</span>}
              {result?.error && <span className="error">{result.error}</span>}
              {result && !result.error && (result.output
                || <span className="muted">The program printed nothing.</span>)}
            </pre>
          </div>
        </section>
      </div>
    </div>
  )
}
