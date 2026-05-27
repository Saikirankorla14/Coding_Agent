import { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar.jsx'
import ChatPanel from './components/ChatPanel.jsx'
import Topbar from './components/Topbar.jsx'

export default function App() {
  const [sessions, setSessions] = useState([
    { id: crypto.randomUUID(), title: 'New Session', messages: [], createdAt: Date.now() }
  ])
  const [activeId, setActiveId] = useState(sessions[0].id)
  const [tools, setTools] = useState([])
  const [healthy, setHealthy] = useState(null)

  useEffect(() => {
    fetch('/api/health')
      .then(r => r.json())
      .then(d => { setHealthy(d.api_key_configured); setTools(d.tools || []) })
      .catch(() => setHealthy(false))
  }, [])

  const activeSession = sessions.find(s => s.id === activeId)

  const newSession = () => {
    const id = crypto.randomUUID()
    setSessions(p => [...p, { id, title: 'New Session', messages: [], createdAt: Date.now() }])
    setActiveId(id)
  }

  const deleteSession = (id) => {
    setSessions(p => {
      const filtered = p.filter(s => s.id !== id)
      if (filtered.length === 0) {
        const newId = crypto.randomUUID()
        setActiveId(newId)
        return [{ id: newId, title: 'New Session', messages: [], createdAt: Date.now() }]
      }
      if (id === activeId) setActiveId(filtered[filtered.length - 1].id)
      return filtered
    })
    fetch('/api/clear', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ session_id: id }) })
  }

  const updateMessages = (msgs) => {
    setSessions(p => p.map(s => {
      if (s.id !== activeId) return s
      const title = msgs.find(m => m.role === 'user')?.content?.slice(0, 40) || 'New Session'
      return { ...s, messages: msgs, title }
    }))
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <Topbar healthy={healthy} tools={tools} />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar
          sessions={sessions}
          activeId={activeId}
          onSelect={setActiveId}
          onNew={newSession}
          onDelete={deleteSession}
        />
        <ChatPanel
          key={activeId}
          session={activeSession}
          onUpdateMessages={updateMessages}
          healthy={healthy}
        />
      </div>
    </div>
  )
}
