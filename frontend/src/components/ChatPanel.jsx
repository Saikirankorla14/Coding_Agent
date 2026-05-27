import { useState, useRef, useEffect } from 'react'
import { Send, Square, Code2, Zap } from 'lucide-react'
import AgentMessage from './AgentMessage.jsx'

const EXAMPLES = [
  'Write a Python binary search function with tests',
  'Debug this: def fib(n): return fib(n-1) + fib(n-2)',
  'Review my React useState hook usage for bugs',
  'Explain how async/await works in JavaScript',
  'Generate docs for a REST API endpoint',
]

export default function ChatPanel({ session, onUpdateMessages, healthy }) {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [liveEvents, setLiveEvents] = useState([])
  const bottomRef = useRef(null)
  const inputRef = useRef(null)
  const abortRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [session?.messages, liveEvents])

  const stop = () => {
    abortRef.current?.abort()
    setLoading(false)
    setLiveEvents([])
  }

  const send = async (text) => {
    const content = (text || input).trim()
    if (!content || loading) return
    if (!healthy) { alert('Backend not ready. Check your .env file.'); return }

    setInput('')
    setLoading(true)
    setLiveEvents([])

    const userMsg = { role: 'user', content }
    const newMessages = [...(session?.messages || []), userMsg]
    onUpdateMessages(newMessages)

    const controller = new AbortController()
    abortRef.current = controller

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: content, session_id: session?.id }),
        signal: controller.signal,
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || `HTTP ${res.status}`)
      }

      const reader = res.body.getReader()
      const dec = new TextDecoder()
      let events = []
      let finalAnswer = ''
      let plan = []

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const lines = dec.decode(value).split('\n').filter(l => l.startsWith('data: '))
        for (const line of lines) {
          const evt = JSON.parse(line.slice(6))

          if (evt.type === 'plan') {
            plan = evt.steps
            events = [...events, evt]
          } else if (evt.type === 'answer') {
            finalAnswer = evt.content
            events = [...events, evt]
          } else if (evt.type === 'done') {
            // Commit to message history
            const assistantMsg = { role: 'assistant', content: finalAnswer, events: events, plan }
            onUpdateMessages([...newMessages, assistantMsg])
            setLiveEvents([])
            setLoading(false)
            return
          } else {
            events = [...events, evt]
          }

          setLiveEvents([...events])
        }
      }
    } catch (err) {
      if (err.name === 'AbortError') return
      const errMsg = { role: 'assistant', content: `Error: ${err.message}`, events: [], plan: [], isError: true }
      onUpdateMessages([...newMessages, errMsg])
      setLiveEvents([])
      setLoading(false)
    }
  }

  const msgs = session?.messages || []

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--bg)' }}>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
        {msgs.length === 0 && liveEvents.length === 0 ? (
          <EmptyState onSelect={send} />
        ) : (
          <>
            {msgs.map((m, i) => (
              <AgentMessage key={i} message={m} />
            ))}
            {loading && liveEvents.length > 0 && (
              <AgentMessage message={{ role: 'assistant', content: '', events: liveEvents, live: true }} />
            )}
            {loading && liveEvents.length === 0 && (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', color: 'var(--text2)', fontSize: 12, marginBottom: '1rem' }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--blue)', animation: 'pulse 1s infinite' }} />
                Agent starting...
              </div>
            )}
          </>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{
        padding: '0.75rem 1.5rem 1rem',
        borderTop: '1px solid var(--border)',
        background: 'var(--bg2)',
      }}>
        <div style={{
          display: 'flex', gap: 8, alignItems: 'flex-end',
          background: 'var(--panel)',
          border: '1px solid var(--border2)',
          borderRadius: 8, padding: '10px 10px 10px 14px',
        }}
          onFocusCapture={e => e.currentTarget.style.borderColor = 'var(--blue)'}
          onBlurCapture={e => e.currentTarget.style.borderColor = 'var(--border2)'}
        >
          <span style={{ color: 'var(--blue)', fontSize: 13, paddingBottom: 1, flexShrink: 0 }}>❯</span>
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
            placeholder="Ask me to write, debug, review, or explain code..."
            rows={1}
            disabled={loading}
            style={{
              flex: 1, background: 'transparent', border: 'none', outline: 'none',
              color: 'var(--text)', fontSize: 13, resize: 'none',
              maxHeight: 140, lineHeight: 1.6,
              opacity: loading ? 0.5 : 1,
            }}
            onInput={e => { e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 140) + 'px' }}
          />
          {loading ? (
            <button
              onClick={stop}
              style={{
                background: 'var(--red-dim)', border: '1px solid var(--red)',
                borderRadius: 6, width: 32, height: 32,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'var(--red)', flexShrink: 0,
              }}
            >
              <Square size={13} fill="currentColor" />
            </button>
          ) : (
            <button
              onClick={() => send()}
              disabled={!input.trim()}
              style={{
                background: input.trim() ? 'var(--blue)' : 'var(--border)',
                border: 'none', borderRadius: 6, width: 32, height: 32,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: input.trim() ? '#000' : 'var(--text3)', flexShrink: 0,
                transition: 'all 0.15s',
              }}
            >
              <Send size={13} />
            </button>
          )}
        </div>
        <div style={{ color: 'var(--text3)', fontSize: 10, marginTop: 6, textAlign: 'center' }}>
          Enter to send · Shift+Enter for new line · Esc to stop
        </div>
      </div>
    </div>
  )
}

function EmptyState({ onSelect }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', paddingBottom: '5rem' }}>
      <div style={{
        width: 64, height: 64, borderRadius: 16,
        background: 'var(--blue-dim)', border: '1px solid var(--blue)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: '1.5rem',
        boxShadow: '0 0 40px rgba(77,159,255,0.1)',
      }}>
        <Code2 size={32} color="var(--blue)" />
      </div>
      <div style={{ fontFamily: 'var(--display)', fontSize: 32, color: 'var(--text)', marginBottom: 8 }}>
        CODING AGENT
      </div>
      <div style={{ color: 'var(--text2)', fontSize: 12, marginBottom: '2rem', textAlign: 'center', maxWidth: 380, lineHeight: 1.8 }}>
        Your personal coding assistant. Write, debug, review, explain, and document code — powered by Groq's LLaMA 3.3 70B.
      </div>
      <div style={{ display: 'grid', gap: 8, width: '100%', maxWidth: 480 }}>
        {EXAMPLES.map(ex => (
          <button
            key={ex}
            onClick={() => onSelect(ex)}
            style={{
              background: 'var(--panel)', border: '1px solid var(--border)',
              borderRadius: 6, padding: '10px 14px', textAlign: 'left',
              color: 'var(--text2)', fontSize: 12, transition: 'all 0.15s',
              display: 'flex', alignItems: 'center', gap: 8,
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--blue)'; e.currentTarget.style.color = 'var(--text)' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text2)' }}
          >
            <Zap size={12} style={{ flexShrink: 0, color: 'var(--blue)' }} />
            {ex}
          </button>
        ))}
      </div>
    </div>
  )
}
