import { useEffect, useState } from 'react';
import { ClipboardCheck, RotateCcw, ExternalLink } from 'lucide-react';
import { PENTEST_PLAYBOOKS } from '../data/playbooks';
import { KALI_TOOLS } from '../data/kaliTools';

const STORAGE_KEY = 'kali_arsenal_playbook_checks';

export function PlaybooksView({ onInspectTool }) {
  const [activeId, setActiveId] = useState(PENTEST_PLAYBOOKS[0].id);
  const [checked, setChecked] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checked));
    } catch {
      // Ignore storage quota errors
    }
  }, [checked]);

  const playbook = PENTEST_PLAYBOOKS.find((p) => p.id === activeId) || PENTEST_PLAYBOOKS[0];

  const allSteps = playbook.phases.flatMap((ph) => ph.steps);
  const completedCount = allSteps.filter((s) => checked[s.id]).length;
  const pct = allSteps.length ? Math.round((completedCount / allSteps.length) * 100) : 0;

  const toggleStep = (id) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const resetPlaybook = () => {
    setChecked((prev) => {
      const next = { ...prev };
      for (const s of allSteps) delete next[s.id];
      return next;
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="panel">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ClipboardCheck size={20} color="#fbbf24" />
              Pentest Methodology Playbooks
            </h2>
            <p className="section-sub" style={{ marginBottom: 0 }}>
              Structured engagement checklists mapping each kill-chain phase to its Kali Linux tooling.
            </p>
          </div>
          <button type="button" className="btn btn-sm" onClick={resetPlaybook}>
            <RotateCcw size={13} />
            Reset Progress
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 16 }}>
          {PENTEST_PLAYBOOKS.map((pb) => (
            <button
              key={pb.id}
              type="button"
              className={`pill-btn ${pb.id === playbook.id ? 'active' : ''}`}
              onClick={() => setActiveId(pb.id)}
              style={{ padding: '8px 14px', fontSize: '0.8rem' }}
            >
              {pb.title}
            </button>
          ))}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="panel" style={{ padding: '14px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.84rem' }}>
          <span style={{ fontWeight: 600 }}>
            {playbook.title} <span className="mono" style={{ color: 'var(--text-muted)', fontWeight: 400 }}>({playbook.scope})</span>
          </span>
          <span className="mono" style={{ color: 'var(--accent-emerald)' }}>
            {completedCount}/{allSteps.length} steps ({pct}%)
          </span>
        </div>
        <div style={{ height: 7, background: 'var(--bg-root)', borderRadius: 99, overflow: 'hidden', border: '1px solid var(--border-subtle)' }}>
          <div
            style={{
              width: `${pct}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #38bdf8, #34d399)',
              transition: 'width 0.25s ease',
            }}
          />
        </div>
      </div>

      {/* Phases */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {playbook.phases.map((phase) => (
          <div key={phase.name} className="panel">
            <h3
              className="mono"
              style={{
                fontSize: '0.84rem',
                color: 'var(--accent-cyan)',
                marginBottom: 12,
                letterSpacing: '0.03em',
              }}
            >
              {phase.name}
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {phase.steps.map((step) => {
                const toolObj = KALI_TOOLS.find((t) => t.id === step.toolId);
                const isDone = Boolean(checked[step.id]);
                return (
                  <div
                    key={step.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      flexWrap: 'wrap',
                      padding: '10px 12px',
                      borderRadius: 6,
                      background: isDone ? 'rgba(52, 211, 153, 0.06)' : 'var(--bg-root)',
                      border: `1px solid ${isDone ? 'rgba(52, 211, 153, 0.3)' : 'var(--border-subtle)'}`,
                    }}
                  >
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        cursor: 'pointer',
                        flex: 1,
                        minWidth: 220,
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isDone}
                        onChange={() => toggleStep(step.id)}
                        style={{ accentColor: '#34d399', width: 16, height: 16 }}
                      />
                      <span
                        style={{
                          fontSize: '0.88rem',
                          textDecoration: isDone ? 'line-through' : 'none',
                          color: isDone ? 'var(--text-muted)' : 'var(--text-primary)',
                        }}
                      >
                        {step.text}
                      </span>
                    </label>

                    {toolObj && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => onInspectTool(toolObj)}
                      >
                        <span>{toolObj.name}</span>
                        <ExternalLink size={12} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
