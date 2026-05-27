import { Terminal, Cpu, Wrench, AlertCircle, CheckCircle } from 'lucide-react'

export default function Topbar({ healthy, tools }) {
  return (
    <div style={{
      height: 48, background: 'var(--bg2)',
      borderBottom: '1px solid var(--border)',
      display: 'flex', alignItems: 'center',
      padding: '0 1rem', gap: 16, flexShrink: 0,
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Terminal size={16} color="var(--blue)" />
        <span style={{
          fontFamily: 'var(--display)', fontSize: 20,
          color: 'var(--text)', letterSpacing: '0.05em'
        }}>CODING AGENT</span>
        <span style={{
          fontSize: 10, color: 'var(--blue)',
          background: 'var(--blue-dim)',
          border: '1px solid var(--blue)',
          borderRadius: 3, padding: '1px 6px', fontWeight: 600,
        }}>v1.0</span>
      </div>

      <div style={{ flex: 1 }} />

      {/* Tools */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <Wrench size={12} color="var(--text3)" />
        <span style={{ color: 'var(--text2)', fontSize: 11 }}>{tools.length} tools</span>
      </div>

      {/* Model */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <Cpu size={12} color="var(--text3)" />
        <span style={{ color: 'var(--text2)', fontSize: 11 }}>llama-3.3-70b</span>
      </div>

      {/* Status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
        {healthy === null
          ? <span style={{ color: 'var(--text3)', fontSize: 11 }}>connecting...</span>
          : healthy
            ? <><CheckCircle size={13} color="var(--green)" /><span style={{ color: 'var(--green)', fontSize: 11 }}>ready</span></>
            : <><AlertCircle size={13} color="var(--red)" /><span style={{ color: 'var(--red)', fontSize: 11 }}>check .env</span></>
        }
      </div>
    </div>
  )
}
