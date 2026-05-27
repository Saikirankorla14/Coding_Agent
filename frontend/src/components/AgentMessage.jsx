import { useState } from 'react'
import { User, Bot, Brain, ListChecks, Wrench, CheckCircle, XCircle, Loader, ChevronDown, ChevronRight, Copy, Check } from 'lucide-react'

export default function AgentMessage({ message }) {
  const isUser = message.role === 'user'
  if (isUser) return <UserMsg content={message.content} />
  return <AssistantMsg message={message} />
}

function UserMsg({ content }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1.25rem', animation: 'fadeIn 0.2s ease' }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', maxWidth: '70%', flexDirection: 'row-reverse' }}>
        <div style={{
          width: 30, height: 30, borderRadius: 8, flexShrink: 0,
          background: 'rgba(77,159,255,0.15)', border: '1px solid rgba(77,159,255,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <User size={14} color="var(--blue)" />
        </div>
        <div style={{
          background: 'var(--blue-dim)', border: '1px solid rgba(77,159,255,0.25)',
          borderRadius: 8, padding: '10px 14px',
          color: 'var(--text)', fontSize: 13, lineHeight: 1.7,
          whiteSpace: 'pre-wrap', wordBreak: 'break-word',
        }}>
          {content}
        </div>
      </div>
    </div>
  )
}

function AssistantMsg({ message }) {
  const { events = [], content, live, plan, isError } = message
  const [collapsed, setCollapsed] = useState({})

  const toggle = (k) => setCollapsed(p => ({ ...p, [k]: !p[k] }))

  const thinkingEvents = events.filter(e => ['planning', 'thinking', 'thought', 'plan'].includes(e.type))
  const toolEvents = events.filter(e => ['tool_call', 'tool_result'].includes(e.type))

  // Pair tool calls with results
  const toolPairs = []
  for (let i = 0; i < toolEvents.length; i++) {
    if (toolEvents[i].type === 'tool_call') {
      const result = toolEvents[i + 1]?.type === 'tool_result' ? toolEvents[i + 1] : null
      toolPairs.push({ call: toolEvents[i], result })
      if (result) i++
    }
  }

  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: '1.5rem', animation: 'fadeIn 0.2s ease' }}>
      <div style={{
        width: 30, height: 30, borderRadius: 8, flexShrink: 0,
        background: 'rgba(61,220,151,0.1)', border: '1px solid rgba(61,220,151,0.3)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {live
          ? <Loader size={14} color="var(--green)" style={{ animation: 'spin 1s linear infinite' }} />
          : <Bot size={14} color="var(--green)" />
        }
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>

        {/* Plan */}
        {plan?.length > 0 && (
          <PlanBlock plan={plan} collapsed={collapsed['plan']} onToggle={() => toggle('plan')} />
        )}

        {/* Thinking */}
        {thinkingEvents.filter(e => e.type === 'thought').map((e, i) => (
          <ThoughtBlock key={i} content={e.content} collapsed={collapsed[`thought_${i}`]} onToggle={() => toggle(`thought_${i}`)} />
        ))}

        {/* Tool calls */}
        {toolPairs.map((pair, i) => (
          <ToolBlock key={i} pair={pair} collapsed={collapsed[`tool_${i}`]} onToggle={() => toggle(`tool_${i}`)} />
        ))}

        {/* Live thinking indicator */}
        {live && events.some(e => e.type === 'thinking') && !content && toolPairs.length === 0 && (
          <div style={{ color: 'var(--text2)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
            <Brain size={12} color="var(--yellow)" />
            <span style={{ animation: 'pulse 1s infinite' }}>Thinking...</span>
          </div>
        )}

        {/* Final answer */}
        {content && (
          <div style={{
            background: isError ? 'var(--red-dim)' : 'var(--panel)',
            border: `1px solid ${isError ? 'rgba(255,85,85,0.3)' : 'var(--border)'}`,
            borderRadius: 8, padding: '12px 16px',
          }}>
            <FormattedContent content={content} />
          </div>
        )}
      </div>
    </div>
  )
}

function PlanBlock({ plan, collapsed, onToggle }) {
  return (
    <div style={{ marginBottom: 8, background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 7, overflow: 'hidden' }}>
      <div onClick={onToggle} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 10px', cursor: 'pointer', userSelect: 'none' }}>
        <ListChecks size={12} color="var(--yellow)" />
        <span style={{ color: 'var(--yellow)', fontSize: 11, fontWeight: 600, flex: 1 }}>PLAN ({plan.length} steps)</span>
        {collapsed ? <ChevronRight size={12} color="var(--text3)" /> : <ChevronDown size={12} color="var(--text3)" />}
      </div>
      {!collapsed && (
        <div style={{ padding: '0 10px 10px', borderTop: '1px solid var(--border)' }}>
          {plan.map((step, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, padding: '4px 0', color: 'var(--text2)', fontSize: 11, alignItems: 'flex-start' }}>
              <span style={{ color: 'var(--yellow)', flexShrink: 0, marginTop: 1 }}>{i + 1}.</span>
              {step.replace(/^Step \d+:\s*/, '')}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function ThoughtBlock({ content, collapsed, onToggle }) {
  return (
    <div style={{ marginBottom: 8, background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 7, overflow: 'hidden' }}>
      <div onClick={onToggle} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 10px', cursor: 'pointer', userSelect: 'none' }}>
        <Brain size={12} color="var(--blue)" />
        <span style={{ color: 'var(--blue)', fontSize: 11, fontWeight: 600, flex: 1 }}>THOUGHT</span>
        {collapsed ? <ChevronRight size={12} color="var(--text3)" /> : <ChevronDown size={12} color="var(--text3)" />}
      </div>
      {!collapsed && (
        <div style={{ padding: '8px 10px', borderTop: '1px solid var(--border)', color: 'var(--text2)', fontSize: 11, lineHeight: 1.7, fontStyle: 'italic' }}>
          {content}
        </div>
      )}
    </div>
  )
}

function ToolBlock({ pair, collapsed, onToggle }) {
  const { call, result } = pair
  const success = result && !result.result?.startsWith('ERROR:')
  const isLoading = !result

  return (
    <div style={{ marginBottom: 8, background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 7, overflow: 'hidden' }}>
      <div onClick={onToggle} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 10px', cursor: 'pointer', userSelect: 'none' }}>
        {isLoading
          ? <Loader size={12} color="var(--yellow)" style={{ animation: 'spin 1s linear infinite', flexShrink: 0 }} />
          : success
            ? <CheckCircle size={12} color="var(--green)" style={{ flexShrink: 0 }} />
            : <XCircle size={12} color="var(--red)" style={{ flexShrink: 0 }} />
        }
        <Wrench size={11} color="var(--text3)" style={{ flexShrink: 0 }} />
        <span style={{ color: 'var(--text)', fontSize: 11, fontWeight: 600, flex: 1 }}>
          {call.tool}
          <span style={{ color: 'var(--text3)', fontWeight: 400 }}>
            {call.input?.language ? ` · ${call.input.language}` : ''}
          </span>
        </span>
        {collapsed ? <ChevronRight size={12} color="var(--text3)" /> : <ChevronDown size={12} color="var(--text3)" />}
      </div>

      {!collapsed && (
        <div style={{ padding: '0 10px 10px', borderTop: '1px solid var(--border)' }}>
          {/* Input summary */}
          {call.input?.task && <div style={{ color: 'var(--text2)', fontSize: 11, marginTop: 8, fontStyle: 'italic' }}>"{call.input.task}"</div>}

          {/* Result */}
          {result && (
            <div style={{ marginTop: 8 }}>
              <FormattedContent content={result.result} compact />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function FormattedContent({ content, compact }) {
  if (!content) return null
  const parts = parseContent(content)

  return (
    <div style={{ color: 'var(--text)', fontSize: 13, lineHeight: 1.7 }}>
      {parts.map((part, i) => {
        if (part.type === 'code') return <CodeBlock key={i} code={part.content} lang={part.lang} compact={compact} />
        return <TextBlock key={i} text={part.content} compact={compact} />
      })}
    </div>
  )
}

function CodeBlock({ code, lang, compact }) {
  const [copied, setCopied] = useState(false)
  const copy = () => { navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 2000) }

  return (
    <div style={{ position: 'relative', margin: compact ? '6px 0' : '10px 0', borderRadius: 6, overflow: 'hidden', border: '1px solid var(--border2)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '5px 12px', background: 'var(--bg2)', borderBottom: '1px solid var(--border)' }}>
        <span style={{ color: 'var(--text3)', fontSize: 10, fontWeight: 600, letterSpacing: '0.1em' }}>{lang || 'CODE'}</span>
        <button onClick={copy} style={{ background: 'none', border: 'none', color: 'var(--text3)', display: 'flex', gap: 4, alignItems: 'center', fontSize: 10, transition: 'color 0.15s' }}
          onMouseEnter={e => e.currentTarget.style.color = 'var(--text)'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--text3)'}
        >
          {copied ? <><Check size={11} />COPIED</> : <><Copy size={11} />COPY</>}
        </button>
      </div>
      <pre style={{
        background: 'var(--bg)', margin: 0, padding: '12px',
        overflow: 'auto', fontSize: 12, lineHeight: 1.6,
        color: 'var(--text)', whiteSpace: 'pre',
        maxHeight: compact ? 200 : 500,
      }}>
        <code>{code.trim()}</code>
      </pre>
    </div>
  )
}

function TextBlock({ text, compact }) {
  if (!text.trim()) return null
  const lines = text.split('\n')
  return (
    <div style={{ marginBottom: 4 }}>
      {lines.map((line, i) => {
        if (!line.trim()) return <div key={i} style={{ height: compact ? 4 : 8 }} />
        if (line.match(/^#{1,3} /)) {
          const level = line.match(/^(#+)/)[1].length
          const txt = line.replace(/^#+\s/, '')
          return <div key={i} style={{ fontFamily: 'var(--sans)', fontWeight: 700, fontSize: level === 1 ? 16 : level === 2 ? 14 : 13, color: 'var(--text)', margin: '8px 0 4px' }}>{txt}</div>
        }
        if (line.match(/^[-*] /)) return (
          <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 2 }}>
            <span style={{ color: 'var(--blue)', flexShrink: 0 }}>›</span>
            <span>{formatInline(line.slice(2))}</span>
          </div>
        )
        if (line.match(/^\d+\. /)) return (
          <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 2 }}>
            <span style={{ color: 'var(--blue)', flexShrink: 0, minWidth: 16 }}>{line.match(/^(\d+)/)[1]}.</span>
            <span>{formatInline(line.replace(/^\d+\. /, ''))}</span>
          </div>
        )
        return <div key={i}>{formatInline(line)}</div>
      })}
    </div>
  )
}

function formatInline(text) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g)
  return parts.map((p, i) => {
    if (p.startsWith('`') && p.endsWith('`')) return <code key={i} style={{ background: 'var(--bg)', color: 'var(--blue)', padding: '1px 5px', borderRadius: 3, fontSize: 12 }}>{p.slice(1, -1)}</code>
    if (p.startsWith('**') && p.endsWith('**')) return <strong key={i} style={{ color: 'var(--text)', fontWeight: 700 }}>{p.slice(2, -2)}</strong>
    if (p.startsWith('*') && p.endsWith('*')) return <em key={i}>{p.slice(1, -1)}</em>
    return p
  })
}

function parseContent(content) {
  const parts = []
  const regex = /```(\w*)\n?([\s\S]*?)```/g
  let last = 0, m

  while ((m = regex.exec(content)) !== null) {
    if (m.index > last) parts.push({ type: 'text', content: content.slice(last, m.index) })
    parts.push({ type: 'code', lang: m[1], content: m[2] })
    last = m.index + m[0].length
  }
  if (last < content.length) parts.push({ type: 'text', content: content.slice(last) })
  return parts
}
