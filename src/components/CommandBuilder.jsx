import { useMemo, useState } from 'react';
import { Sliders, Terminal, RotateCcw } from 'lucide-react';
import { KALI_TOOLS } from '../data/kaliTools';
import { CopyButton } from './CopyButton';

const BUILDER_TOOLS = KALI_TOOLS.filter((t) => Boolean(t.builder));

function getInitialState(tool) {
  const state = { target: tool.builder.targetPlaceholder || '' };
  for (const opt of tool.builder.options) {
    if (opt.type === 'checkbox' || opt.type === 'select') {
      state[opt.id] = opt.defaultValue;
    } else {
      state[opt.id] = '';
    }
  }
  return state;
}

export function CommandBuilder({ initialToolId, onRunInTerminal }) {
  const [selectedId, setSelectedId] = useState(
    BUILDER_TOOLS.some((t) => t.id === initialToolId) ? initialToolId : BUILDER_TOOLS[0].id
  );

  const activeTool = useMemo(
    () => BUILDER_TOOLS.find((t) => t.id === selectedId) || BUILDER_TOOLS[0],
    [selectedId]
  );

  const [formState, setFormState] = useState(() => getInitialState(activeTool));

  const handleSelectTool = (toolId) => {
    setSelectedId(toolId);
    const nextTool = BUILDER_TOOLS.find((t) => t.id === toolId) || BUILDER_TOOLS[0];
    setFormState(getInitialState(nextTool));
  };

  const generatedCommand = useMemo(() => {
    const b = activeTool.builder;
    const parts = [];
    if (b.sudo) parts.push('sudo');
    parts.push(b.baseCmd);

    // Special ordering for gobuster subcommand mode
    if (activeTool.id === 'gobuster' && formState.mode) {
      parts.push(formState.mode);
    }

    for (const opt of b.options) {
      if (activeTool.id === 'gobuster' && opt.id === 'mode') continue;
      if (activeTool.id === 'hydra' && opt.id === 'service') continue;

      const val = formState[opt.id];
      if (opt.type === 'checkbox' && val) {
        parts.push(opt.flag);
      } else if (opt.type === 'select' && val) {
        parts.push(val);
      } else if (opt.type === 'text' && val && val.trim() !== '') {
        parts.push(`${opt.flagPrefix}${val.trim()}`);
      }
    }

    const targetVal = (formState.target || '').trim();
    if (targetVal) {
      if (activeTool.id === 'hydra') {
        const svc = formState.service || 'ssh';
        parts.push(`${svc}://${targetVal}`);
      } else if (b.targetFlag) {
        if (b.noSpaceTargetFlag) {
          parts.push(`${b.targetFlag}${targetVal}`);
        } else {
          parts.push(`${b.targetFlag} ${targetVal}`);
        }
      } else {
        parts.push(targetVal);
      }
    }

    return parts.join(' ');
  }, [activeTool, formState]);

  const updateField = (id, value) => {
    setFormState((prev) => ({ ...prev, [id]: value }));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="panel">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <Sliders size={20} color="#38bdf8" />
              Interactive Command Builder
            </h2>
            <p className="section-sub" style={{ marginBottom: 0 }}>
              Assemble syntactically valid Kali Linux CLI commands by toggling flags, wordlists, and target parameters.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setFormState(getInitialState(activeTool))}
          >
            <RotateCcw size={13} />
            Reset Flags
          </button>
        </div>

        {/* Tool selector tabs */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 18 }}>
          {BUILDER_TOOLS.map((tool) => (
            <button
              key={tool.id}
              type="button"
              className={`pill-btn ${tool.id === activeTool.id ? 'active' : ''}`}
              onClick={() => handleSelectTool(tool.id)}
              style={{ padding: '8px 14px', fontSize: '0.8rem' }}
            >
              {tool.name}
            </button>
          ))}
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 18,
          alignItems: 'start',
        }}
      >
        {/* Left: Flag Controls */}
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
            PARAMETERS & FLAGS — {activeTool.name.toUpperCase()}
          </div>

          <div>
            <label
              htmlFor="builder-target"
              style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 6 }}
            >
              {activeTool.builder.targetLabel}
            </label>
            <input
              id="builder-target"
              type="text"
              className="search-input"
              style={{ paddingLeft: 12 }}
              value={formState.target || ''}
              placeholder={activeTool.builder.targetPlaceholder}
              onChange={(e) => updateField('target', e.target.value)}
            />
          </div>

          {activeTool.builder.options.map((opt) => {
            if (opt.type === 'select') {
              return (
                <div key={opt.id}>
                  <label
                    htmlFor={`opt-${opt.id}`}
                    style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 6 }}
                  >
                    {opt.label}
                  </label>
                  <select
                    id={`opt-${opt.id}`}
                    className="search-input"
                    style={{ paddingLeft: 12 }}
                    value={formState[opt.id] || ''}
                    onChange={(e) => updateField(opt.id, e.target.value)}
                  >
                    {opt.choices.map((ch) => (
                      <option key={ch.value} value={ch.value}>
                        {ch.label}
                      </option>
                    ))}
                  </select>
                </div>
              );
            }

            if (opt.type === 'text') {
              return (
                <div key={opt.id}>
                  <label
                    htmlFor={`opt-${opt.id}`}
                    style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 6 }}
                  >
                    {opt.label}
                  </label>
                  <input
                    id={`opt-${opt.id}`}
                    type="text"
                    className="search-input"
                    style={{ paddingLeft: 12 }}
                    placeholder={opt.placeholder}
                    value={formState[opt.id] || ''}
                    onChange={(e) => updateField(opt.id, e.target.value)}
                  />
                </div>
              );
            }

            return (
              <label
                key={opt.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '8px 10px',
                  borderRadius: 6,
                  background: 'var(--bg-root)',
                  border: '1px solid var(--border-subtle)',
                  cursor: 'pointer',
                  fontSize: '0.84rem',
                }}
              >
                <input
                  type="checkbox"
                  checked={Boolean(formState[opt.id])}
                  onChange={(e) => updateField(opt.id, e.target.checked)}
                  style={{ accentColor: '#38bdf8', width: 15, height: 15 }}
                />
                <span className="mono">{opt.label}</span>
              </label>
            );
          })}
        </div>

        {/* Right: Live Output & Reference */}
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
            GENERATED COMMAND
          </div>

          <div className="code-block" style={{ padding: '16px', fontSize: '0.9rem', lineHeight: 1.5 }}>
            <code style={{ wordBreak: 'break-all' }}>{generatedCommand}</code>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <CopyButton text={generatedCommand} label="Copy Command" />
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onRunInTerminal(generatedCommand)}
            >
              <Terminal size={15} />
              Execute in Lab Terminal
            </button>
          </div>

          <div
            style={{
              marginTop: 8,
              paddingTop: 14,
              borderTop: '1px solid var(--border-subtle)',
            }}
          >
            <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 8 }}>
              TOOL BRIEF — {activeTool.mitre}
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
              {activeTool.description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
