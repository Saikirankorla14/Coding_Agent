import { useState } from 'react'
import { Plus, MessageSquare, Trash2, Code2, Bug, FileText, Search } from 'lucide-react'

const QUICK = [
  { icon: Code2,    label: 'Write a function',   prompt: 'Write a Python function that' },
  { icon: Bug,      label: 'Debug my code',       prompt: 'Debug this code:\n\n```\n\n```\n\nError: ' },
  { icon: Search,   label: 'Review my code',      prompt: 'Review this code for bugs and improvements:\n\n```\n\n```' },
  { icon: FileText, label: 'Generate docs',       prompt: 'Generate documentation for this code:\n\n```\n\n```' },
]

export default function Sidebar({ sessions, activeId, onSelect, onNew, onDelete }) {
  const [hovered, setHovered] = useState(null)

  return (
    <div style={{
      width: 240, minWidth: 240,
      background: 'var(--bg2)',
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      overflow: 'hidden',
    }}>
      {/* New session */}
      <div style={{ padding: '0.75rem' }}>
        <button
          onClick={onNew}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 8,
            background: 'var(--blue-dim)', border: '1px solid var(--blue)',
            borderRadius: 6, padding: '8px 12px',
            color: 'var(--blue)', fontSize: 12, fontWeight: 600,
            transition: 'all 0.15s',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(77,159,255,0.18)'}
          onMouseLeave={e => e.currentTarget.style.background = 'var(--blue-dim)'}
        >
          <Plus size={14} /> New Session
        </button>
      </div>

      {/* Quick prompts */}
      <div style={{ padding: '0 0.75rem', marginBottom: 8 }}>
        <div style={{ color: 'var(--text3)', fontSize: 10, letterSpacing: '0.12em', fontWeight: 600, marginBottom: 6 }}>
          QUICK START
        </div>
        {QUICK.map(({ icon: Icon, label }) => (
          <div key={label} style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '6px 8px', borderRadius: 5, cursor: 'pointer',
            color: 'var(--text2)', fontSize: 11,
            transition: 'all 0.1s',
          }}
            onMouseEnter={e => { e.currentTarget.style.background = 'var(--panel)'; e.currentTarget.style.color = 'var(--text)' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text2)' }}
          >
            <Icon size={12} style={{ flexShrink: 0 }} />
            {label}
          </div>
        ))}
      </div>

      <div style={{ height: 1, background: 'var(--border)', margin: '0 0.75rem' }} />

      {/* Sessions */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0.5rem 0.75rem' }}>
        <div style={{ color: 'var(--text3)', fontSize: 10, letterSpacing: '0.12em', fontWeight: 600, marginBottom: 6, marginTop: 8 }}>
          SESSIONS
        </div>
        {[...sessions].reverse().map(s => (
          <div
            key={s.id}
            onClick={() => onSelect(s.id)}
            onMouseEnter={() => setHovered(s.id)}
            onMouseLeave={() => setHovered(null)}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '7px 8px', borderRadius: 5, cursor: 'pointer',
              background: s.id === activeId ? 'var(--panel)' : 'transparent',
              border: `1px solid ${s.id === activeId ? 'var(--border2)' : 'transparent'}`,
              marginBottom: 2, transition: 'all 0.1s',
            }}
          >
            <MessageSquare size={11} color={s.id === activeId ? 'var(--blue)' : 'var(--text3)'} style={{ flexShrink: 0 }} />
            <span style={{
              flex: 1, fontSize: 11,
              color: s.id === activeId ? 'var(--text)' : 'var(--text2)',
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>{s.title}</span>
            {hovered === s.id && (
              <button
                onClick={e => { e.stopPropagation(); onDelete(s.id) }}
                style={{ background: 'none', border: 'none', color: 'var(--text3)', display: 'flex', borderRadius: 3, transition: 'color 0.1s' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--red)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text3)'}
              >
                <Trash2 size={11} />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div style={{ padding: '0.75rem', borderTop: '1px solid var(--border)', fontSize: 10, color: 'var(--text3)' }}>
        Groq · LLaMA 3.3 · 70B
      </div>
    </div>
  )
}
