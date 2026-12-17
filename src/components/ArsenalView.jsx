import { useMemo, useState } from 'react';
import { Search, Terminal, Sliders, X, ShieldAlert, Package, ChevronRight } from 'lucide-react';
import { KALI_CATEGORIES, RISK_LEVELS } from '../data/categories';
import { KALI_TOOLS } from '../data/kaliTools';
import { CopyButton } from './CopyButton';

export function ArsenalView({ selectedTool, setSelectedTool, onOpenBuilder, onRunInTerminal }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState('all');

  const categoryCounts = useMemo(() => {
    const counts = { all: KALI_TOOLS.length };
    for (const tool of KALI_TOOLS) {
      counts[tool.category] = (counts[tool.category] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return KALI_TOOLS.filter((tool) => {
      if (activeCategory !== 'all' && tool.category !== activeCategory) return false;
      if (riskFilter !== 'all' && tool.risk !== riskFilter) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.tagline.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.package.toLowerCase().includes(q) ||
        tool.mitre.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, searchQuery, riskFilter]);

  const activeCategoryObj = KALI_CATEGORIES.find((c) => c.id === activeCategory);

  return (
    <div className="arsenal-layout">
      {/* Category Sidebar */}
      <aside className="sidebar-panel" aria-label="Kali Linux Categories">
        <div className="sidebar-heading">Kali Metapackage Categories</div>
        {KALI_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`cat-btn ${activeCategory === cat.id ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat.id)}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  background: cat.color,
                  flexShrink: 0,
                }}
              />
              <span>{cat.shortName}</span>
            </span>
            <span className="cat-count">{categoryCounts[cat.id] || 0}</span>
          </button>
        ))}
      </aside>

      {/* Main Catalog Area */}
      <section>
        <div className="toolbar">
          <div className="search-box">
            <Search size={15} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search tools, flags, MITRE TTPs, apt packages (e.g. nmap, sqli, kerberos)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filter-pills" role="group" aria-label="Filter by risk level">
            {[
              { id: 'all', label: 'ALL RISK' },
              { id: 'low', label: 'PASSIVE' },
              { id: 'medium', label: 'ACTIVE' },
              { id: 'high', label: 'INTRUSIVE' },
              { id: 'critical', label: 'EXPLOIT' },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                className={`pill-btn ${riskFilter === pill.id ? 'active' : ''}`}
                onClick={() => setRiskFilter(pill.id)}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category Header Banner */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 14,
            padding: '0 2px',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span
                className="mono"
                style={{
                  fontSize: '0.72rem',
                  color: activeCategoryObj?.color || '#38bdf8',
                  border: `1px solid ${activeCategoryObj?.color || '#38bdf8'}55`,
                  padding: '2px 7px',
                  borderRadius: 4,
                }}
              >
                {activeCategoryObj?.code}
              </span>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem' }}>
                {activeCategoryObj?.name}
              </h2>
            </div>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 3 }}>
              {activeCategoryObj?.description}
            </p>
          </div>
          <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Showing {filteredTools.length} of {KALI_TOOLS.length} tools
          </div>
        </div>

        {/* Tools Grid */}
        {filteredTools.length === 0 ? (
          <div className="panel" style={{ textAlign: 'center', padding: '48px 20px' }}>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 10 }}>
              No Kali tools matched your current filter.
            </p>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setActiveCategory('all');
                setRiskFilter('all');
                setSearchQuery('');
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="tools-grid">
            {filteredTools.map((tool) => {
              const risk = RISK_LEVELS[tool.risk] || RISK_LEVELS.medium;
              return (
                <article
                  key={tool.id}
                  className="tool-card"
                  onClick={() => setSelectedTool(tool)}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedTool(tool);
                    }
                  }}
                >
                  <div className="tool-card-top">
                    <div>
                      <div className="tool-name">{tool.name}</div>
                      <div className="tool-pkg">apt: {tool.package}</div>
                    </div>
                    <span
                      className="risk-badge"
                      style={{ color: risk.color, background: risk.bg }}
                    >
                      {risk.label}
                    </span>
                  </div>

                  <p className="tool-tagline">{tool.tagline}</p>

                  <div className="tool-syntax-preview" title={tool.syntax}>
                    $ {tool.syntax}
                  </div>

                  <div className="tool-card-footer">
                    <span>{tool.interface}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--accent-cyan)' }}>
                      Inspect <ChevronRight size={13} />
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Deep Inspector Drawer */}
      {selectedTool && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedTool(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedTool.name} documentation`}
        >
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem' }}>
                    {selectedTool.name}
                  </h2>
                  <span
                    className="risk-badge"
                    style={{
                      color: RISK_LEVELS[selectedTool.risk].color,
                      background: RISK_LEVELS[selectedTool.risk].bg,
                    }}
                  >
                    {RISK_LEVELS[selectedTool.risk].label}
                  </span>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
                  {selectedTool.tagline}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setSelectedTool(null)}
                aria-label="Close inspector"
              >
                <X size={16} />
              </button>
            </div>

            {/* Metadata strip */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                gap: 10,
                padding: 12,
                background: 'var(--bg-root)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 6,
              }}
            >
              <div>
                <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                  APT PACKAGE
                </div>
                <div className="mono" style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                  <Package size={13} color="#38bdf8" />
                  sudo apt install {selectedTool.package}
                </div>
              </div>
              <div>
                <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                  MITRE ATT&CK
                </div>
                <div className="mono" style={{ fontSize: '0.8rem', marginTop: 2, color: '#fbbf24' }}>
                  {selectedTool.mitre}
                </div>
              </div>
            </div>

            <p style={{ fontSize: '0.92rem', color: 'var(--text-primary)', lineHeight: 1.6 }}>
              {selectedTool.description}
            </p>

            {/* Quick Actions */}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {selectedTool.builder && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    onOpenBuilder(selectedTool.id);
                    setSelectedTool(null);
                  }}
                >
                  <Sliders size={15} />
                  Open in Command Builder
                </button>
              )}
              <button
                type="button"
                className="btn"
                onClick={() => {
                  const cmd = selectedTool.examples?.[0]?.cmd || selectedTool.syntax;
                  onRunInTerminal(cmd);
                  setSelectedTool(null);
                }}
              >
                <Terminal size={15} />
                Test in Lab Terminal
              </button>
            </div>

            {/* Base Syntax */}
            <div>
              <h3 className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 8 }}>
                BASE SYNTAX
              </h3>
              <div className="code-block">
                <code>{selectedTool.syntax}</code>
                <CopyButton text={selectedTool.syntax} />
              </div>
            </div>

            {/* Key Flags */}
            <div>
              <h3 className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 8 }}>
                ESSENTIAL FLAGS & OPTIONS
              </h3>
              <div
                style={{
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 6,
                  overflow: 'hidden',
                }}
              >
                {selectedTool.flags.map((f, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'minmax(150px, 210px) 1fr',
                      gap: 12,
                      padding: '9px 12px',
                      background: idx % 2 === 0 ? 'var(--bg-root)' : 'var(--bg-surface)',
                      borderBottom: idx < selectedTool.flags.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                      fontSize: '0.84rem',
                    }}
                  >
                    <code style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>{f.flag}</code>
                    <span style={{ color: 'var(--text-secondary)' }}>{f.desc}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Real-World Examples */}
            <div>
              <h3 className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 8 }}>
                FIELD EXAMPLES
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {selectedTool.examples.map((ex, i) => (
                  <div
                    key={i}
                    style={{
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 6,
                      padding: 12,
                    }}
                  >
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                      {ex.title}
                    </div>
                    <div className="code-block" style={{ marginBottom: 6 }}>
                      <code>{ex.cmd}</code>
                      <CopyButton text={ex.cmd} />
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {ex.note}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Authorization Notice */}
            <div
              style={{
                display: 'flex',
                gap: 10,
                padding: 12,
                borderRadius: 6,
                background: 'rgba(251, 191, 36, 0.08)',
                border: '1px solid rgba(251, 191, 36, 0.25)',
                fontSize: '0.8rem',
                color: '#fde68a',
              }}
            >
              <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>
                Use Kali Linux tools strictly on systems you own or have explicit written authorization to test.
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
