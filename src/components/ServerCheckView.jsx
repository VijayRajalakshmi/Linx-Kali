import { useMemo, useState } from 'react';
import {
  Activity,
  ShieldCheck,
  ShieldAlert,
  Download,
  Globe,
  Lock,
  Server,
  Terminal,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { CopyButton } from './CopyButton';

const SECURITY_HEADERS = [
  {
    key: 'strict-transport-security',
    name: 'Strict-Transport-Security (HSTS)',
    weight: 15,
    severity: 'high',
    recommendation: 'Set `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload` to prevent SSL stripping.',
  },
  {
    key: 'content-security-policy',
    name: 'Content-Security-Policy (CSP)',
    weight: 15,
    severity: 'high',
    recommendation: 'Define a strict CSP (`default-src \'self\'`) to mitigate XSS and unauthorized script injection.',
  },
  {
    key: 'x-frame-options',
    name: 'X-Frame-Options',
    weight: 10,
    severity: 'medium',
    recommendation: 'Set `X-Frame-Options: DENY` or `SAMEORIGIN` (or CSP `frame-ancestors`) to block clickjacking.',
  },
  {
    key: 'x-content-type-options',
    name: 'X-Content-Type-Options',
    weight: 10,
    severity: 'medium',
    recommendation: 'Set `X-Content-Type-Options: nosniff` to prevent MIME-type sniffing attacks.',
  },
  {
    key: 'referrer-policy',
    name: 'Referrer-Policy',
    weight: 8,
    severity: 'low',
    recommendation: 'Set `Referrer-Policy: strict-origin-when-cross-origin` to avoid leaking URL paths to third parties.',
  },
  {
    key: 'permissions-policy',
    name: 'Permissions-Policy',
    weight: 7,
    severity: 'low',
    recommendation: 'Restrict browser features (`geolocation=(), microphone=(), camera=()`) via Permissions-Policy.',
  },
];

function evaluateAudit(probe) {
  if (!probe) return null;

  let score = 100;
  const findings = [];
  const headerRows = [];
  const headers = probe.http?.headers || {};

  // Normalize header keys to lowercase
  const normHeaders = {};
  for (const [k, v] of Object.entries(headers)) {
    normHeaders[k.toLowerCase()] = Array.isArray(v) ? v.join(', ') : String(v);
  }

  // 1. Transport / TLS check
  if (probe.protocol !== 'https') {
    score -= 25;
    findings.push({
      severity: 'critical',
      title: 'Unencrypted HTTP Transport',
      detail: 'Target was probed over plain HTTP. Credentials and session tokens are exposed in transit.',
      remediation: 'Enforce HTTPS across all endpoints and redirect HTTP (80) to HTTPS (443).',
      toolId: 'wireshark',
    });
  } else if (probe.http?.tls) {
    const t = probe.http.tls;
    if (!t.authorized) {
      score -= 15;
      findings.push({
        severity: 'high',
        title: `Untrusted or Self-Signed TLS Certificate (${t.authError || 'Verification Failed'})`,
        detail: `Certificate subject: ${t.subject || 'Unknown'}, Issuer: ${t.issuer || 'Unknown'}.`,
        remediation: 'Install a valid CA-signed certificate (e.g., Let\'s Encrypt) with full intermediate chain.',
        toolId: 'nmap',
      });
    } else {
      findings.push({
        severity: 'pass',
        title: `Valid TLS Certificate (${t.protocol || 'TLS'})`,
        detail: `Issued by ${t.issuer || 'Trusted CA'} for ${t.subject || probe.hostname}. Expires: ${t.validTo || 'N/A'}.`,
        remediation: 'No action required; monitor certificate renewal.',
      });
    }
  }

  // 2. HTTP Availability
  if (probe.httpError || !probe.http) {
    score -= 20;
    findings.push({
      severity: 'high',
      title: 'HTTP Endpoint Unreachable or Timed Out',
      detail: probe.httpError || 'No HTTP response received from target.',
      remediation: 'Verify firewall rules, port 80/443 listener, and DNS resolution.',
      toolId: 'nmap',
    });
  } else {
    // 3. Security Headers
    for (const spec of SECURITY_HEADERS) {
      const presentVal = normHeaders[spec.key];
      if (presentVal) {
        headerRows.push({ ...spec, status: 'present', value: presentVal });
      } else {
        score -= spec.weight;
        headerRows.push({ ...spec, status: 'missing', value: null });
        findings.push({
          severity: spec.severity,
          title: `Missing Security Header: ${spec.name}`,
          detail: `The HTTP response did not include ${spec.key}.`,
          remediation: spec.recommendation,
          toolId: 'nikto',
        });
      }
    }

    // 4. Information Disclosure Headers
    const serverBanner = normHeaders['server'];
    const poweredBy = normHeaders['x-powered-by'];
    if (serverBanner && /\d/.test(serverBanner)) {
      score -= 5;
      findings.push({
        severity: 'low',
        title: `Server Version Banner Exposed (${serverBanner})`,
        detail: 'Detailed software version in the Server header aids attacker CVE targeting.',
        remediation: 'Configure `ServerTokens Prod` (Apache) or `server_tokens off;` (Nginx).',
        toolId: 'whatweb',
      });
    }
    if (poweredBy) {
      score -= 5;
      findings.push({
        severity: 'low',
        title: `Technology Stack Exposed via X-Powered-By (${poweredBy})`,
        detail: 'X-Powered-By reveals backend runtime/framework.',
        remediation: 'Strip `X-Powered-By` at the reverse proxy or application middleware.',
        toolId: 'whatweb',
      });
    }
  }

  // 5. DNS Checks (SPF / DMARC)
  const txtRecords = probe.dns?.txt || [];
  const hasSpf = txtRecords.some((t) => t.toLowerCase().includes('v=spf1'));
  if (probe.dns && !hasSpf && !/^\d+\.\d+\.\d+\.\d+$/.test(probe.hostname)) {
    score -= 5;
    findings.push({
      severity: 'low',
      title: 'No SPF Record Found in DNS TXT',
      detail: 'Missing `v=spf1` TXT record may allow domain email spoofing.',
      remediation: 'Publish an SPF TXT record authorizing legitimate mail servers.',
      toolId: 'dnsenum',
    });
  }

  score = Math.max(0, Math.min(100, score));
  let grade = 'F';
  if (score >= 90) grade = 'A';
  else if (score >= 80) grade = 'B';
  else if (score >= 70) grade = 'C';
  else if (score >= 55) grade = 'D';

  const gradeColor =
    grade === 'A' ? '#34d399' : grade === 'B' ? '#38bdf8' : grade === 'C' ? '#fbbf24' : '#f87171';

  return { score, grade, gradeColor, findings, headerRows, normHeaders };
}

function buildMarkdownReport(probe, audit) {
  const lines = [
    `# Server Security & Endpoint Audit Report`,
    `- **Target:** ${probe.target}`,
    `- **Hostname:** ${probe.hostname}`,
    `- **Checked At:** ${probe.checkedAt}`,
    `- **Security Score:** ${audit.score}/100 (Grade ${audit.grade})`,
    `- **HTTP Status:** ${probe.http ? `${probe.http.statusCode} ${probe.http.statusMessage || ''} (${probe.http.latencyMs}ms)` : `Unreachable (${probe.httpError || 'Error'})`}`,
    '',
    `## DNS Footprint`,
    `- **A:** ${probe.dns?.a?.join(', ') || 'None'}`,
    `- **AAAA:** ${probe.dns?.aaaa?.join(', ') || 'None'}`,
    `- **NS:** ${probe.dns?.ns?.join(', ') || 'None'}`,
    `- **MX:** ${probe.dns?.mx?.join(', ') || 'None'}`,
    '',
    `## Security Headers`,
    ...audit.headerRows.map(
      (h) => `- **${h.name}:** ${h.status === 'present' ? `PRESENT (\`${h.value}\`)` : 'MISSING'}`
    ),
    '',
    `## Findings & Remediation`,
    ...audit.findings.map(
      (f, i) =>
        `### ${i + 1}. [${f.severity.toUpperCase()}] ${f.title}\n- **Detail:** ${f.detail}\n- **Remediation:** ${f.remediation}`
    ),
  ];
  return lines.join('\n');
}

async function browserFallbackProbe(rawTarget) {
  const withProto = /^https?:\/\//i.test(rawTarget) ? rawTarget : `https://${rawTarget}`;
  const parsed = new URL(withProto);
  const start = Date.now();
  let reachable = false;
  try {
    await fetch(parsed.href, { mode: 'no-cors' });
    reachable = true;
  } catch {
    reachable = false;
  }
  const latencyMs = Date.now() - start;

  // Query Google DoH for A/MX/TXT/NS
  const queryDoH = async (type) => {
    try {
      const r = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(parsed.hostname)}&type=${type}`);
      const j = await r.json();
      return (j.Answer || []).map((a) => a.data);
    } catch {
      return [];
    }
  };
  const [a, mx, txt, ns] = await Promise.all([queryDoH('A'), queryDoH('MX'), queryDoH('TXT'), queryDoH('NS')]);

  return {
    target: parsed.href,
    hostname: parsed.hostname,
    protocol: parsed.protocol.replace(':', ''),
    checkedAt: new Date().toISOString(),
    mode: 'browser-doh-fallback',
    dns: { a, aaaa: [], mx, txt, ns },
    http: reachable ? { statusCode: 200, statusMessage: 'Reachable (CORS opaque)', latencyMs, headers: {} } : null,
    httpError: reachable ? null : 'Browser fetch failed or blocked by network',
  };
}

export function ServerCheckView({ onRunInTerminal }) {
  const [target, setTarget] = useState('https://example.com');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [probeResult, setProbeResult] = useState(null);

  const audit = useMemo(() => evaluateAudit(probeResult), [probeResult]);

  const markdownReport = useMemo(() => {
    if (!probeResult || !audit) return '';
    return buildMarkdownReport(probeResult, audit);
  }, [probeResult, audit]);

  const runCheck = async (customTarget) => {
    const t = (customTarget ?? target).trim();
    if (!t) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/check-server?target=${encodeURIComponent(t)}`);
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        setProbeResult(data);
      } else {
        // Static build fallback
        const fallback = await browserFallbackProbe(t);
        setProbeResult(fallback);
      }
    } catch (err) {
      try {
        const fallback = await browserFallbackProbe(t);
        setProbeResult(fallback);
      } catch {
        setError(err.message || 'Failed to check server endpoint');
      }
    } finally {
      setLoading(false);
    }
  };

  const downloadFile = (filename, content, mime) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadHtmlReport = () => {
    if (!probeResult || !audit) return;
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>Server Audit - ${probeResult.hostname}</title>
<style>body{font-family:system-ui,sans-serif;background:#0b0e14;color:#f1f5f9;max-width:900px;margin:40px auto;padding:0 20px;line-height:1.5}
.card{background:#111620;border:1px solid #1e293b;border-radius:8px;padding:18px;margin-bottom:16px}
code{background:#05070a;padding:2px 6px;border-radius:4px;color:#34d399}</style></head>
<body><h1>Server Security Audit Report</h1>
<div class="card"><strong>Target:</strong> ${probeResult.target}<br><strong>Score:</strong> ${audit.score}/100 (Grade ${audit.grade})<br><strong>Checked:</strong> ${probeResult.checkedAt}</div>
<div class="card"><h2>Findings (${audit.findings.length})</h2>${audit.findings
      .map((f) => `<p><strong>[${f.severity.toUpperCase()}] ${f.title}</strong><br>${f.detail}<br><em>Remediation:</em> ${f.remediation}</p>`)
      .join('')}</div></body></html>`;
    downloadFile(`server-audit-${probeResult.hostname}.html`, html, 'text/html');
  };

  const severityStyle = (sev) => {
    switch (sev) {
      case 'critical':
        return { color: '#f87171', bg: 'rgba(248,113,113,0.12)' };
      case 'high':
        return { color: '#fb923c', bg: 'rgba(251,146,60,0.12)' };
      case 'medium':
        return { color: '#fbbf24', bg: 'rgba(251,191,36,0.12)' };
      case 'pass':
        return { color: '#34d399', bg: 'rgba(52,211,153,0.12)' };
      default:
        return { color: '#38bdf8', bg: 'rgba(56,189,248,0.12)' };
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Input Panel */}
      <div className="panel">
        <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Activity size={20} color="#38bdf8" />
          Server Point Check & Security Report
        </h2>
        <p className="section-sub">
          Probe any HTTP/HTTPS server endpoint for live response status, TLS certificate health, DNS records, and OWASP security headers—then export a full audit report.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runCheck();
          }}
          style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}
        >
          <input
            type="text"
            className="search-input"
            style={{ flex: 1, minWidth: 260, paddingLeft: 14 }}
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            placeholder="https://example.com or api.target.org"
            aria-label="Target server URL or hostname"
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            <ShieldCheck size={16} />
            {loading ? 'Probing Endpoint...' : 'Run Server Audit'}
          </button>
        </form>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
          {['https://example.com', 'https://kali.org', 'https://github.com'].map((preset) => (
            <button
              key={preset}
              type="button"
              className="pill-btn"
              onClick={() => {
                setTarget(preset);
                runCheck(preset);
              }}
            >
              {preset}
            </button>
          ))}
        </div>

        {error && (
          <div
            style={{
              marginTop: 12,
              padding: 10,
              borderRadius: 6,
              background: 'rgba(248,113,113,0.1)',
              border: '1px solid rgba(248,113,113,0.35)',
              color: '#fca5a5',
              fontSize: '0.85rem',
            }}
          >
            {error}
          </div>
        )}
      </div>

      {/* Report Output */}
      {probeResult && audit && (
        <>
          {/* Summary KPI Strip */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: 14,
            }}
          >
            <div className="panel" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  SECURITY SCORE
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.9rem', fontWeight: 700, color: audit.gradeColor }}>
                  {audit.score}/100
                </div>
              </div>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 8,
                  display: 'grid',
                  placeItems: 'center',
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.4rem',
                  fontWeight: 700,
                  color: audit.gradeColor,
                  border: `1px solid ${audit.gradeColor}55`,
                  background: `${audit.gradeColor}15`,
                }}
              >
                {audit.grade}
              </div>
            </div>

            <div className="panel">
              <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
                <Server size={12} /> HTTP STATUS & LATENCY
              </div>
              <div className="mono" style={{ fontSize: '1.1rem', fontWeight: 600, marginTop: 6, color: probeResult.http ? '#34d399' : '#f87171' }}>
                {probeResult.http ? `${probeResult.http.statusCode} ${probeResult.http.statusMessage || ''}` : 'UNREACHABLE'}
              </div>
              <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                {probeResult.http ? `${probeResult.http.latencyMs} ms` : probeResult.httpError}
              </div>
            </div>

            <div className="panel">
              <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
                <Lock size={12} /> TLS CERTIFICATE
              </div>
              <div className="mono" style={{ fontSize: '0.95rem', fontWeight: 600, marginTop: 6 }}>
                {probeResult.http?.tls
                  ? `${probeResult.http.tls.protocol || 'TLS'} • ${probeResult.http.tls.authorized ? 'Trusted' : 'Untrusted'}`
                  : probeResult.protocol === 'https'
                    ? 'HTTPS (No Cert Info)'
                    : 'Plain HTTP'}
              </div>
              <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                {probeResult.http?.tls?.issuer || '—'}
              </div>
            </div>

            <div className="panel">
              <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
                <Globe size={12} /> PRIMARY IP (DNS A)
              </div>
              <div className="mono" style={{ fontSize: '0.95rem', fontWeight: 600, marginTop: 6, color: 'var(--accent-cyan)' }}>
                {probeResult.dns?.a?.[0] || 'No A Record'}
              </div>
              <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                Mode: {probeResult.mode}
              </div>
            </div>
          </div>

          {/* Export Toolbar */}
          <div className="panel" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, padding: '12px 18px' }}>
            <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Report generated at {new Date(probeResult.checkedAt).toLocaleString()}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <CopyButton text={markdownReport} label="Copy Markdown Report" />
              <button
                type="button"
                className="btn btn-sm"
                onClick={downloadHtmlReport}
              >
                <Download size={13} />
                Download HTML
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() =>
                  downloadFile(
                    `server-audit-${probeResult.hostname}.json`,
                    JSON.stringify({ probe: probeResult, audit }, null, 2),
                    'application/json'
                  )
                }
              >
                <Download size={13} />
                Download JSON
              </button>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => onRunInTerminal(`nikto -h ${probeResult.target}`)}
              >
                <Terminal size={13} />
                Verify with Nikto
              </button>
            </div>
          </div>

          {/* Security Headers Table + DNS */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16 }}>
            <div className="panel">
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', marginBottom: 12 }}>
                HTTP Security Headers
              </h3>
              {audit.headerRows.length === 0 ? (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  No HTTP headers available (endpoint unreachable or CORS-restricted).
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {audit.headerRows.map((h) => (
                    <div
                      key={h.key}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        gap: 10,
                        padding: '9px 11px',
                        borderRadius: 6,
                        background: 'var(--bg-root)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <div>
                        <div className="mono" style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                          {h.name}
                        </div>
                        {h.value && (
                          <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2, wordBreak: 'break-all' }}>
                            {h.value}
                          </div>
                        )}
                      </div>
                      {h.status === 'present' ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#34d399', fontSize: '0.75rem', fontFamily: 'var(--font-mono)', flexShrink: 0 }}>
                          <CheckCircle2 size={14} /> SET
                        </span>
                      ) : (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#f87171', fontSize: '0.75rem', fontFamily: 'var(--font-mono)', flexShrink: 0 }}>
                          <XCircle size={14} /> MISSING
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="panel">
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', marginBottom: 12 }}>
                DNS & Infrastructure Records
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.83rem' }}>
                {[
                  { label: 'A (IPv4)', vals: probeResult.dns?.a },
                  { label: 'AAAA (IPv6)', vals: probeResult.dns?.aaaa },
                  { label: 'NS (Nameservers)', vals: probeResult.dns?.ns },
                  { label: 'MX (Mail)', vals: probeResult.dns?.mx },
                  { label: 'TXT (SPF/Verification)', vals: probeResult.dns?.txt },
                ].map((row) => (
                  <div
                    key={row.label}
                    style={{
                      padding: '8px 11px',
                      borderRadius: 6,
                      background: 'var(--bg-root)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div className="mono" style={{ fontSize: '0.71rem', color: 'var(--text-muted)', marginBottom: 3 }}>
                      {row.label}
                    </div>
                    <div className="mono" style={{ color: 'var(--text-primary)', wordBreak: 'break-all' }}>
                      {row.vals && row.vals.length > 0 ? row.vals.join(' | ') : 'None'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Prioritized Findings */}
          <div className="panel">
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldAlert size={18} color="#fbbf24" />
              Audit Findings & Remediation ({audit.findings.length})
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {audit.findings.map((f, idx) => {
                const st = severityStyle(f.severity);
                return (
                  <div
                    key={idx}
                    style={{
                      padding: 14,
                      borderRadius: 6,
                      background: 'var(--bg-root)',
                      border: `1px solid ${st.color}33`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span
                          className="risk-badge"
                          style={{ color: st.color, background: st.bg, textTransform: 'uppercase' }}
                        >
                          {f.severity}
                        </span>
                        <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>{f.title}</span>
                      </div>
                      {f.severity !== 'pass' && (
                        <AlertTriangle size={15} color={st.color} />
                      )}
                    </div>
                    <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{f.detail}</p>
                    <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>
                      <strong style={{ color: 'var(--accent-cyan)' }}>Remediation:</strong> {f.remediation}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
