import { useMemo, useState } from 'react';
import { Wrench, Radio, Binary, Network } from 'lucide-react';
import { COMMON_PORTS, REVERSE_SHELLS } from '../data/playbooks';
import { CopyButton } from './CopyButton';

function identifyHash(str) {
  const s = str.trim();
  if (!s) return 'Paste a hash string to identify its probable algorithm';
  if (/^\$2[aby]\$\d{2}\$/.test(s)) return 'bcrypt ($2a$ / $2b$ / $2y$) — Hashcat mode 3200';
  if (/^\$6\$/.test(s)) return 'SHA-512 Crypt (Linux /etc/shadow) — Hashcat mode 1800';
  if (/^\$5\$/.test(s)) return 'SHA-256 Crypt (Linux) — Hashcat mode 7400';
  if (/^\$1\$/.test(s)) return 'MD5 Crypt — Hashcat mode 500';
  if (/^[a-fA-F0-9]{32}$/.test(s)) return '32 hex chars: MD5 (mode 0) or NTLM (mode 1000)';
  if (/^[a-fA-F0-9]{40}$/.test(s)) return '40 hex chars: SHA-1 (mode 100) or MySQL5 (mode 300)';
  if (/^[a-fA-F0-9]{64}$/.test(s)) return '64 hex chars: SHA-256 (mode 1400)';
  if (/^[a-fA-F0-9]{128}$/.test(s)) return '128 hex chars: SHA-512 (mode 1700)';
  return `Unrecognized or custom format (${s.length} chars)`;
}

function rot13(str) {
  return str.replace(/[a-zA-Z]/g, (c) => {
    const base = c <= 'Z' ? 65 : 97;
    return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base);
  });
}

export function UtilitiesView() {
  const [lhost, setLhost] = useState('10.10.14.2');
  const [lport, setLport] = useState('4444');
  const [shellId, setShellId] = useState(REVERSE_SHELLS[0].id);

  const [codecInput, setCodecInput] = useState('admin:Password123!');
  const [codecMode, setCodecMode] = useState('b64-enc');

  const [hashInput, setHashInput] = useState('8846f7eaee8fb117ad06bdd830b7586c');
  const [portFilter, setPortFilter] = useState('');

  const activeShell = REVERSE_SHELLS.find((s) => s.id === shellId) || REVERSE_SHELLS[0];
  const shellCmd = activeShell.template(lhost || '10.10.14.2', lport || '4444');
  const listenerCmd = `nc -lvnp ${lport || '4444'}`;

  const codecOutput = useMemo(() => {
    try {
      switch (codecMode) {
        case 'b64-enc':
          return btoa(unescape(encodeURIComponent(codecInput)));
        case 'b64-dec':
          return decodeURIComponent(escape(atob(codecInput.trim())));
        case 'url-enc':
          return encodeURIComponent(codecInput);
        case 'url-dec':
          return decodeURIComponent(codecInput);
        case 'hex-enc':
          return Array.from(codecInput)
            .map((c) => c.charCodeAt(0).toString(16).padStart(2, '0'))
            .join('');
        case 'rot13':
          return rot13(codecInput);
        default:
          return codecInput;
      }
    } catch {
      return 'Error: Invalid input for selected decoding mode.';
    }
  }, [codecInput, codecMode]);

  const filteredPorts = useMemo(() => {
    const q = portFilter.trim().toLowerCase();
    if (!q) return COMMON_PORTS;
    return COMMON_PORTS.filter(
      (p) =>
        p.port.toLowerCase().includes(q) ||
        p.service.toLowerCase().includes(q) ||
        p.notes.toLowerCase().includes(q)
    );
  }, [portFilter]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="panel" style={{ padding: '16px 20px' }}>
        <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Wrench size={20} color="#38bdf8" />
          Field Utilities & Cheatsheets
        </h2>
        <p className="section-sub" style={{ marginBottom: 0 }}>
          Offline payload generators, encoding/hash decoders, and high-value port enumeration reference.
        </p>
      </div>

      {/* Top Row: Reverse Shell + Codec/Hash */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: 18,
        }}
      >
        {/* Reverse Shell Generator */}
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Radio size={17} color="#f87171" />
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem' }}>
              Reverse Shell Generator
            </h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: 10 }}>
            <div>
              <label htmlFor="lhost" style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 4 }}>
                LHOST (Attacker IP)
              </label>
              <input
                id="lhost"
                type="text"
                className="search-input"
                style={{ paddingLeft: 10 }}
                value={lhost}
                onChange={(e) => setLhost(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="lport" style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 4 }}>
                LPORT
              </label>
              <input
                id="lport"
                type="text"
                className="search-input"
                style={{ paddingLeft: 10 }}
                value={lport}
                onChange={(e) => setLport(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {REVERSE_SHELLS.map((sh) => (
              <button
                key={sh.id}
                type="button"
                className={`pill-btn ${sh.id === shellId ? 'active' : ''}`}
                onClick={() => setShellId(sh.id)}
              >
                {sh.name}
              </button>
            ))}
          </div>

          <div>
            <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 5 }}>
              PAYLOAD
            </div>
            <div className="code-block" style={{ fontSize: '0.78rem' }}>
              <code style={{ wordBreak: 'break-all' }}>{shellCmd}</code>
              <CopyButton text={shellCmd} />
            </div>
          </div>

          <div>
            <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 5 }}>
              KALI LISTENER
            </div>
            <div className="code-block" style={{ fontSize: '0.8rem', color: '#38bdf8' }}>
              <code>{listenerCmd}</code>
              <CopyButton text={listenerCmd} />
            </div>
          </div>
        </div>

        {/* Encoder / Decoder + Hash ID */}
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Binary size={17} color="#a78bfa" />
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem' }}>
              Encoder / Decoder & Hash ID
            </h3>
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[
              { id: 'b64-enc', label: 'Base64 Enc' },
              { id: 'b64-dec', label: 'Base64 Dec' },
              { id: 'url-enc', label: 'URL Enc' },
              { id: 'url-dec', label: 'URL Dec' },
              { id: 'hex-enc', label: 'Hex' },
              { id: 'rot13', label: 'ROT13' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                className={`pill-btn ${codecMode === m.id ? 'active' : ''}`}
                onClick={() => setCodecMode(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>

          <textarea
            rows={2}
            className="search-input"
            style={{ paddingLeft: 10, resize: 'vertical' }}
            value={codecInput}
            onChange={(e) => setCodecInput(e.target.value)}
            placeholder="Enter text or payload to encode/decode..."
          />

          <div className="code-block" style={{ fontSize: '0.8rem' }}>
            <code style={{ wordBreak: 'break-all' }}>{codecOutput}</code>
            <CopyButton text={codecOutput} />
          </div>

          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 12 }}>
            <label htmlFor="hash-id" className="mono" style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 6 }}>
              HASH TYPE IDENTIFIER
            </label>
            <input
              id="hash-id"
              type="text"
              className="search-input"
              style={{ paddingLeft: 10, marginBottom: 8 }}
              value={hashInput}
              onChange={(e) => setHashInput(e.target.value)}
              placeholder="Paste MD5, NTLM, SHA256, bcrypt, or shadow hash..."
            />
            <div className="mono" style={{ fontSize: '0.8rem', color: 'var(--accent-amber)' }}>
              {identifyHash(hashInput)}
            </div>
          </div>
        </div>
      </div>

      {/* Common Ports Cheatsheet */}
      <div className="panel">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Network size={18} color="#34d399" />
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem' }}>
              High-Value Ports & Attack Vectors
            </h3>
          </div>
          <input
            type="text"
            className="search-input"
            style={{ maxWidth: 280, paddingLeft: 12 }}
            placeholder="Filter port or service (e.g. 445, smb)..."
            value={portFilter}
            onChange={(e) => setPortFilter(e.target.value)}
          />
        </div>

        <div style={{ overflowX: 'auto', border: '1px solid var(--border-subtle)', borderRadius: 6 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ background: 'var(--bg-root)', textAlign: 'left', borderBottom: '1px solid var(--border-subtle)' }}>
                <th className="mono" style={{ padding: '10px 14px', color: 'var(--text-muted)', fontSize: '0.73rem' }}>PORT</th>
                <th className="mono" style={{ padding: '10px 14px', color: 'var(--text-muted)', fontSize: '0.73rem' }}>PROTO</th>
                <th className="mono" style={{ padding: '10px 14px', color: 'var(--text-muted)', fontSize: '0.73rem' }}>SERVICE</th>
                <th className="mono" style={{ padding: '10px 14px', color: 'var(--text-muted)', fontSize: '0.73rem' }}>PENTEST NOTES & TOOLS</th>
              </tr>
            </thead>
            <tbody>
              {filteredPorts.map((row, idx) => (
                <tr
                  key={row.port}
                  style={{
                    background: idx % 2 === 0 ? 'var(--bg-surface)' : 'var(--bg-root)',
                    borderBottom: idx < filteredPorts.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                  }}
                >
                  <td className="mono" style={{ padding: '9px 14px', color: 'var(--accent-cyan)', fontWeight: 600 }}>
                    {row.port}
                  </td>
                  <td className="mono" style={{ padding: '9px 14px', color: 'var(--text-muted)' }}>
                    {row.proto}
                  </td>
                  <td style={{ padding: '9px 14px', fontWeight: 600 }}>{row.service}</td>
                  <td style={{ padding: '9px 14px', color: 'var(--text-secondary)' }}>{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
