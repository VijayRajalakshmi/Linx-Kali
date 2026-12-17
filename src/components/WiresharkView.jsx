import { useMemo, useRef, useState } from 'react';
import {
  Wifi,
  Upload,
  Filter,
  Eye,
  X,
  Terminal,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import {
  SAMPLE_CAPTURES,
  parsePcapBuffer,
  stringToHexDump,
} from '../utils/pcapParser';
import { CopyButton } from './CopyButton';

function protoColor(proto) {
  switch ((proto || '').toUpperCase()) {
    case 'HTTP':
      return { color: '#34d399', bg: 'rgba(52, 211, 153, 0.08)' };
    case 'DNS':
      return { color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.08)' };
    case 'SMB2':
      return { color: '#fbbf24', bg: 'rgba(251, 191, 36, 0.1)' };
    case 'TLSV1.3':
    case 'TLS':
      return { color: '#c084fc', bg: 'rgba(192, 132, 252, 0.08)' };
    case 'ICMP':
    case 'ARP':
      return { color: '#f472b6', bg: 'rgba(244, 114, 182, 0.08)' };
    default:
      return { color: '#94a3b8', bg: 'transparent' };
  }
}

function matchesDisplayFilter(pkt, rawFilter) {
  const f = rawFilter.trim().toLowerCase();
  if (!f) return true;

  // Support common Wireshark display filter expressions
  if (f.startsWith('ip.addr ==')) {
    const targetIp = f.replace('ip.addr ==', '').trim();
    return pkt.src.toLowerCase() === targetIp || pkt.dst.toLowerCase() === targetIp;
  }
  if (f.startsWith('tcp.port ==')) {
    const port = Number(f.replace('tcp.port ==', '').trim());
    return pkt.srcPort === port || pkt.dstPort === port;
  }
  if (f === 'tcp.flags.syn == 1') {
    return (pkt.flags || '').toLowerCase().includes('syn');
  }
  if (f.startsWith('http.request.method ==')) {
    const method = f.replace('http.request.method ==', '').trim().toUpperCase();
    return (pkt.payload || '').toUpperCase().startsWith(method);
  }

  return (
    pkt.protocol.toLowerCase().includes(f) ||
    pkt.src.toLowerCase().includes(f) ||
    pkt.dst.toLowerCase().includes(f) ||
    pkt.info.toLowerCase().includes(f) ||
    (pkt.payload || '').toLowerCase().includes(f)
  );
}

export function WiresharkView({ onRunInTerminal }) {
  const [captureName, setCaptureName] = useState(SAMPLE_CAPTURES[0].name);
  const [packets, setPackets] = useState(SAMPLE_CAPTURES[0].packets);
  const [displayFilter, setDisplayFilter] = useState('');
  const [selectedNo, setSelectedNo] = useState(SAMPLE_CAPTURES[0].packets[2]?.no || 1);
  const [streamModalOpen, setStreamModalOpen] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [expandedLayers, setExpandedLayers] = useState({
    frame: true,
    ip: true,
    l4: true,
    app: true,
  });
  const fileInputRef = useRef(null);

  const filteredPackets = useMemo(
    () => packets.filter((p) => matchesDisplayFilter(p, displayFilter)),
    [packets, displayFilter]
  );

  const selectedPacket = useMemo(
    () =>
      filteredPackets.find((p) => p.no === selectedNo) ||
      filteredPackets[0] ||
      null,
    [filteredPackets, selectedNo]
  );

  const streamPackets = useMemo(() => {
    if (!selectedPacket?.streamId) return [];
    return packets.filter((p) => p.streamId === selectedPacket.streamId);
  }, [packets, selectedPacket]);

  const handleLoadSample = (cap) => {
    setCaptureName(cap.name);
    setPackets(cap.packets);
    setSelectedNo(cap.packets[0]?.no || 1);
    setUploadError(null);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    try {
      const buf = await file.arrayBuffer();
      const parsed = parsePcapBuffer(buf);
      if (parsed.length === 0) {
        throw new Error('No packets found in PCAP file.');
      }
      setCaptureName(file.name);
      setPackets(parsed);
      setSelectedNo(parsed[0].no);
    } catch (err) {
      setUploadError(err.message || 'Failed to parse PCAP file.');
    } finally {
      e.target.value = '';
    }
  };

  const toggleLayer = (key) => {
    setExpandedLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const tsharkEquivalent = displayFilter.trim()
    ? `tshark -r capture.pcap -Y "${displayFilter.trim()}"`
    : 'tshark -r capture.pcap -V';

  const hexDumpText = selectedPacket
    ? selectedPacket.hex ||
      stringToHexDump(
        selectedPacket.payload || `${selectedPacket.src} -> ${selectedPacket.dst} ${selectedPacket.info}`
      )
    : '';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Header & Capture Loader */}
      <div className="panel" style={{ padding: '16px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Wifi size={20} color="#38bdf8" />
              Wireshark Packet Inspector
            </h2>
            <p className="section-sub" style={{ marginBottom: 0 }}>
              Inspect protocol layers, apply Wireshark display filters, follow TCP streams, or upload your own <code style={{ color: 'var(--accent-cyan)' }}>.pcap</code> capture.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pcap,.cap"
              style={{ display: 'none' }}
              onChange={handleFileUpload}
            />
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={13} />
              Open .pcap File
            </button>
            <CopyButton text={tsharkEquivalent} label="Copy tshark CLI" />
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onRunInTerminal(tsharkEquivalent)}
            >
              <Terminal size={13} />
              Lab Terminal
            </button>
          </div>
        </div>

        {/* Sample Capture Switcher */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
          {SAMPLE_CAPTURES.map((cap) => (
            <button
              key={cap.id}
              type="button"
              className={`pill-btn ${captureName === cap.name ? 'active' : ''}`}
              onClick={() => handleLoadSample(cap)}
            >
              {cap.name}
            </button>
          ))}
        </div>

        {uploadError && (
          <div
            style={{
              marginTop: 10,
              padding: '8px 12px',
              borderRadius: 6,
              background: 'rgba(248, 113, 113, 0.1)',
              border: '1px solid rgba(248, 113, 113, 0.35)',
              color: '#fca5a5',
              fontSize: '0.82rem',
            }}
          >
            {uploadError}
          </div>
        )}
      </div>

      {/* Display Filter Bar */}
      <div className="toolbar" style={{ marginBottom: 0 }}>
        <div className="search-box">
          <Filter size={14} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Apply display filter (e.g. http, dns, smb2, ip.addr == 10.10.14.55, tcp.port == 80, tcp.flags.syn == 1)..."
            value={displayFilter}
            onChange={(e) => setDisplayFilter(e.target.value)}
          />
        </div>
        <div className="filter-pills">
          {[
            { label: 'ALL', val: '' },
            { label: 'http', val: 'http' },
            { label: 'dns', val: 'dns' },
            { label: 'smb2', val: 'smb2' },
            { label: 'tcp.flags.syn == 1', val: 'tcp.flags.syn == 1' },
            { label: 'tcp.port == 80', val: 'tcp.port == 80' },
          ].map((p) => (
            <button
              key={p.label}
              type="button"
              className={`pill-btn ${displayFilter === p.val ? 'active' : ''}`}
              onClick={() => setDisplayFilter(p.val)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Pane 1: Packet List */}
      <div className="panel" style={{ padding: 0, overflow: 'hidden' }}>
        <div
          style={{
            padding: '8px 14px',
            background: 'var(--bg-root)',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.75rem',
          }}
          className="mono"
        >
          <span style={{ color: 'var(--text-secondary)' }}>
            CAPTURE: <strong style={{ color: 'var(--text-primary)' }}>{captureName}</strong>
          </span>
          <span style={{ color: 'var(--text-muted)' }}>
            Displayed: {filteredPackets.length} / {packets.length} packets
          </span>
        </div>

        <div style={{ maxHeight: 270, overflowY: 'auto', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }} className="mono">
            <thead>
              <tr style={{ background: '#090c11', borderBottom: '1px solid var(--border-subtle)', textAlign: 'left', position: 'sticky', top: 0 }}>
                <th style={{ padding: '7px 10px', color: 'var(--text-muted)' }}>No.</th>
                <th style={{ padding: '7px 10px', color: 'var(--text-muted)' }}>Time</th>
                <th style={{ padding: '7px 10px', color: 'var(--text-muted)' }}>Source</th>
                <th style={{ padding: '7px 10px', color: 'var(--text-muted)' }}>Destination</th>
                <th style={{ padding: '7px 10px', color: 'var(--text-muted)' }}>Protocol</th>
                <th style={{ padding: '7px 10px', color: 'var(--text-muted)' }}>Len</th>
                <th style={{ padding: '7px 10px', color: 'var(--text-muted)' }}>Info</th>
              </tr>
            </thead>
            <tbody>
              {filteredPackets.map((pkt) => {
                const isSelected = selectedPacket?.no === pkt.no;
                const pc = protoColor(pkt.protocol);
                return (
                  <tr
                    key={pkt.no}
                    onClick={() => setSelectedNo(pkt.no)}
                    style={{
                      cursor: 'pointer',
                      background: isSelected ? 'rgba(56, 189, 248, 0.16)' : pc.bg,
                      borderBottom: '1px solid rgba(30, 41, 59, 0.5)',
                    }}
                  >
                    <td style={{ padding: '6px 10px', color: 'var(--text-muted)' }}>{pkt.no}</td>
                    <td style={{ padding: '6px 10px', color: 'var(--text-secondary)' }}>{pkt.time}</td>
                    <td style={{ padding: '6px 10px' }}>{pkt.src}</td>
                    <td style={{ padding: '6px 10px' }}>{pkt.dst}</td>
                    <td style={{ padding: '6px 10px', color: pc.color, fontWeight: 600 }}>{pkt.protocol}</td>
                    <td style={{ padding: '6px 10px', color: 'var(--text-muted)' }}>{pkt.length}</td>
                    <td style={{ padding: '6px 10px', color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>{pkt.info}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Panes 2 & 3: Packet Details Tree + Hex Dump */}
      {selectedPacket && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: 14,
          }}
        >
          {/* Pane 2: Protocol Tree */}
          <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
              <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                PACKET DETAILS — FRAME #{selectedPacket.no}
              </span>
              {selectedPacket.streamId && (
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => setStreamModalOpen(true)}
                >
                  <Eye size={13} />
                  Follow TCP Stream
                </button>
              )}
            </div>

            <div className="mono" style={{ fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {/* Frame Layer */}
              <div style={{ background: 'var(--bg-root)', border: '1px solid var(--border-subtle)', borderRadius: 5, padding: '7px 10px' }}>
                <button
                  type="button"
                  onClick={() => toggleLayer('frame')}
                  style={{ background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, font: 'inherit', fontWeight: 600 }}
                >
                  {expandedLayers.frame ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  Frame {selectedPacket.no}: {selectedPacket.length} bytes on wire
                </button>
                {expandedLayers.frame && (
                  <div style={{ paddingLeft: 20, marginTop: 4, color: 'var(--text-secondary)', fontSize: '0.76rem' }}>
                    <div>Arrival Time: +{selectedPacket.time} seconds</div>
                    <div>Capture: {captureName}</div>
                  </div>
                )}
              </div>

              {/* IP Layer */}
              <div style={{ background: 'var(--bg-root)', border: '1px solid var(--border-subtle)', borderRadius: 5, padding: '7px 10px' }}>
                <button
                  type="button"
                  onClick={() => toggleLayer('ip')}
                  style={{ background: 'none', border: 'none', color: '#38bdf8', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, font: 'inherit', fontWeight: 600 }}
                >
                  {expandedLayers.ip ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  Internet Protocol Version 4, Src: {selectedPacket.src}, Dst: {selectedPacket.dst}
                </button>
                {expandedLayers.ip && (
                  <div style={{ paddingLeft: 20, marginTop: 4, color: 'var(--text-secondary)', fontSize: '0.76rem' }}>
                    <div>Source Address: {selectedPacket.src}</div>
                    <div>Destination Address: {selectedPacket.dst}</div>
                  </div>
                )}
              </div>

              {/* Transport Layer */}
              {(selectedPacket.srcPort || selectedPacket.dstPort) && (
                <div style={{ background: 'var(--bg-root)', border: '1px solid var(--border-subtle)', borderRadius: 5, padding: '7px 10px' }}>
                  <button
                    type="button"
                    onClick={() => toggleLayer('l4')}
                    style={{ background: 'none', border: 'none', color: '#fbbf24', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, font: 'inherit', fontWeight: 600 }}
                  >
                    {expandedLayers.l4 ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    Transport ({selectedPacket.protocol}), Src Port: {selectedPacket.srcPort}, Dst Port: {selectedPacket.dstPort}
                  </button>
                  {expandedLayers.l4 && (
                    <div style={{ paddingLeft: 20, marginTop: 4, color: 'var(--text-secondary)', fontSize: '0.76rem' }}>
                      <div>Source Port: {selectedPacket.srcPort}</div>
                      <div>Destination Port: {selectedPacket.dstPort}</div>
                      {selectedPacket.flags && <div>Flags: [{selectedPacket.flags}]</div>}
                    </div>
                  )}
                </div>
              )}

              {/* Application Layer */}
              {selectedPacket.payload && (
                <div style={{ background: 'var(--bg-root)', border: '1px solid var(--border-subtle)', borderRadius: 5, padding: '7px 10px' }}>
                  <button
                    type="button"
                    onClick={() => toggleLayer('app')}
                    style={{ background: 'none', border: 'none', color: '#34d399', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, font: 'inherit', fontWeight: 600 }}
                  >
                    {expandedLayers.app ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    Application Layer ({selectedPacket.protocol})
                  </button>
                  {expandedLayers.app && (
                    <pre style={{ paddingLeft: 20, marginTop: 6, color: '#cbd5e1', fontSize: '0.75rem', whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                      {selectedPacket.payload}
                    </pre>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Pane 3: Hex / ASCII Bytes */}
          <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                PACKET BYTES (HEX / ASCII)
              </span>
              <CopyButton text={hexDumpText} label="Copy Hex" />
            </div>
            <pre
              className="mono"
              style={{
                background: '#05070a',
                border: '1px solid var(--border-subtle)',
                borderRadius: 6,
                padding: 12,
                fontSize: '0.75rem',
                lineHeight: 1.55,
                color: '#94a3b8',
                overflowX: 'auto',
                maxHeight: 260,
                margin: 0,
              }}
            >
              {hexDumpText}
            </pre>
          </div>
        </div>
      )}

      {/* Follow TCP Stream Modal */}
      {streamModalOpen && selectedPacket && (
        <div
          className="modal-backdrop"
          onClick={() => setStreamModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Follow TCP Stream"
        >
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem' }}>
                  Follow TCP Stream ({selectedPacket.streamId})
                </h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Reconstructed cleartext conversation across {streamPackets.length} packet(s).
                </p>
              </div>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setStreamModalOpen(false)}
                aria-label="Close stream"
              >
                <X size={15} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {streamPackets.map((sp) => {
                const isClient = sp.src === streamPackets[0]?.src;
                return (
                  <div
                    key={sp.no}
                    style={{
                      padding: 12,
                      borderRadius: 6,
                      background: isClient ? 'rgba(248, 113, 113, 0.08)' : 'rgba(56, 189, 248, 0.08)',
                      border: `1px solid ${isClient ? 'rgba(248, 113, 113, 0.25)' : 'rgba(56, 189, 248, 0.25)'}`,
                    }}
                  >
                    <div className="mono" style={{ fontSize: '0.72rem', color: isClient ? '#fca5a5' : '#7dd3fc', marginBottom: 4 }}>
                      #{sp.no} • {sp.src}:{sp.srcPort} → {sp.dst}:{sp.dstPort} [{sp.protocol}]
                    </div>
                    <pre className="mono" style={{ fontSize: '0.78rem', whiteSpace: 'pre-wrap', wordBreak: 'break-all', color: '#e2e8f0' }}>
                      {sp.payload || sp.info}
                    </pre>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
