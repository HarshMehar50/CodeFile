// How each backend language is shown. `monaco` is the editor's name for it.
const languages = {
  python: { label: 'Python', monaco: 'python', color: '#6cb2eb' },
  javascript: { label: 'JavaScript', monaco: 'javascript', color: '#f0d84a' },
  java: { label: 'Java', monaco: 'java', color: '#f0905a' },
  c: { label: 'C', monaco: 'c', color: '#a9b7c6' },
  cpp: { label: 'C++', monaco: 'cpp', color: '#9a9cf0' },
  go: { label: 'Go', monaco: 'go', color: '#5ed3e0' },
  bash: { label: 'Bash', monaco: 'shell', color: '#8fd07a' },
}

export const languageInfo = (id) =>
  languages[id] || { label: id, monaco: 'plaintext', color: '#a9b7c6' }
