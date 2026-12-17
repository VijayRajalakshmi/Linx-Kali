// Lightweight client-side PCAP (libpcap) binary parser + realistic training captures

function formatIp(bytes, offset) {
  return `${bytes[offset]}.${bytes[offset + 1]}.${bytes[offset + 2]}.${bytes[offset + 3]}`;
}

function bytesToHexDump(bytes, maxLen = 256) {
  const slice = bytes.slice(0, maxLen);
  const lines = [];
  for (let i = 0; i < slice.length; i += 16) {
    const chunk = slice.slice(i, i + 16);
    const offsetStr = i.toString(16).padStart(4, '0');
    const hexParts = Array.from(chunk).map((b) => b.toString(16).padStart(2, '0'));
    const hexStr = hexParts.join(' ').padEnd(16 * 3 - 1, ' ');
    const asciiStr = Array.from(chunk)
      .map((b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : '.'))
      .join('');
    lines.push(`${offsetStr}   ${hexStr}   ${asciiStr}`);
  }
  return lines.join('\n');
}

export function stringToHexDump(str) {
  const encoder = new TextEncoder();
  return bytesToHexDump(encoder.encode(str));
}

export function parsePcapBuffer(arrayBuffer) {
  const view = new DataView(arrayBuffer);
  if (arrayBuffer.byteLength < 24) {
    throw new Error('File too small to be a valid PCAP capture.');
  }

  const magic = view.getUint32(0, false);
  let littleEndian = false;
  if (magic === 0xd4c3b2a1 || magic === 0x4d3cb2a1) {
    littleEndian = true;
  } else if (magic === 0xa1b2c3d4 || magic === 0xa1b23c4d) {
    littleEndian = false;
  } else {
    throw new Error('Unsupported file format. Please upload a standard .pcap (libpcap) file.');
  }

  const packets = [];
  let offset = 24;
  let baseTs = null;
  let idx = 1;

  while (offset + 16 <= arrayBuffer.byteLength && idx <= 500) {
    const tsSec = view.getUint32(offset, littleEndian);
    const tsUsec = view.getUint32(offset + 4, littleEndian);
    const inclLen = view.getUint32(offset + 8, littleEndian);
    offset += 16;

    if (offset + inclLen > arrayBuffer.byteLength) break;

    const ts = tsSec + tsUsec / 1e6;
    if (baseTs === null) baseTs = ts;
    const relTime = (ts - baseTs).toFixed(6);

    const pktBytes = new Uint8Array(arrayBuffer, offset, inclLen);
    offset += inclLen;

    let src = '00:00:00:00:00:00';
    let dst = '00:00:00:00:00:00';
    let protocol = 'ETH';
    let info = `Ethernet Frame (${inclLen} bytes)`;
    let srcPort = null;
    let dstPort = null;
    let flags = '';
    let payloadText = '';

    // Ethernet II (14 bytes)
    if (pktBytes.length >= 14) {
      const etherType = (pktBytes[12] << 8) | pktBytes[13];
      if (etherType === 0x0806) {
        protocol = 'ARP';
        info = 'ARP Request / Reply';
      } else if (etherType === 0x0800 && pktBytes.length >= 34) {
        const ihl = (pktBytes[14] & 0x0f) * 4;
        const ipProto = pktBytes[23];
        src = formatIp(pktBytes, 26);
        dst = formatIp(pktBytes, 30);

        const l4Offset = 14 + ihl;
        if (ipProto === 1) {
          protocol = 'ICMP';
          const icmpType = pktBytes[l4Offset];
          info = icmpType === 8 ? 'Echo (ping) request' : icmpType === 0 ? 'Echo (ping) reply' : `ICMP type ${icmpType}`;
        } else if (ipProto === 6 && pktBytes.length >= l4Offset + 20) {
          protocol = 'TCP';
          srcPort = (pktBytes[l4Offset] << 8) | pktBytes[l4Offset + 1];
          dstPort = (pktBytes[l4Offset + 2] << 8) | pktBytes[l4Offset + 3];
          const tcpHdrLen = ((pktBytes[l4Offset + 12] >> 4) & 0x0f) * 4;
          const tcpFlags = pktBytes[l4Offset + 13];
          const flagNames = [];
          if (tcpFlags & 0x02) flagNames.push('SYN');
          if (tcpFlags & 0x10) flagNames.push('ACK');
          if (tcpFlags & 0x08) flagNames.push('PSH');
          if (tcpFlags & 0x01) flagNames.push('FIN');
          if (tcpFlags & 0x04) flagNames.push('RST');
          flags = flagNames.join(', ');

          const appOffset = l4Offset + tcpHdrLen;
          const appBytes = pktBytes.slice(appOffset);
          payloadText = new TextDecoder('utf-8', { fatal: false }).decode(appBytes);

          if ((srcPort === 80 || dstPort === 80 || srcPort === 8080 || dstPort === 8080) && /^(GET|POST|PUT|DELETE|HTTP\/)/.test(payloadText)) {
            protocol = 'HTTP';
            info = payloadText.split(/\r?\n/)[0] || `HTTP ${srcPort} -> ${dstPort}`;
          } else if (srcPort === 443 || dstPort === 443) {
            protocol = 'TLSv1.3';
            info = `${srcPort} → ${dstPort} [${flags}] Application Data`;
          } else if (srcPort === 445 || dstPort === 445) {
            protocol = 'SMB2';
            info = `${srcPort} → ${dstPort} [${flags}] SMB2 Session/Tree`;
          } else if (srcPort === 22 || dstPort === 22) {
            protocol = 'SSH';
            info = `${srcPort} → ${dstPort} [${flags}] Encrypted Packet`;
          } else {
            info = `${srcPort} → ${dstPort} [${flags || 'TCP'}] Len=${appBytes.length}`;
          }
        } else if (ipProto === 17 && pktBytes.length >= l4Offset + 8) {
          protocol = 'UDP';
          srcPort = (pktBytes[l4Offset] << 8) | pktBytes[l4Offset + 1];
          dstPort = (pktBytes[l4Offset + 2] << 8) | pktBytes[l4Offset + 3];
          if (srcPort === 53 || dstPort === 53) {
            protocol = 'DNS';
            info = `Standard DNS ${srcPort} → ${dstPort} (${inclLen} bytes)`;
          } else {
            info = `${srcPort} → ${dstPort} Len=${inclLen - l4Offset - 8}`;
          }
        }
      }
    }

    packets.push({
      no: idx++,
      time: relTime,
      src,
      dst,
      protocol,
      length: inclLen,
      info,
      srcPort,
      dstPort,
      flags,
      payload: payloadText,
      hex: bytesToHexDump(pktBytes),
      streamId: srcPort && dstPort ? `${[src, dst].sort().join('-')}:${[srcPort, dstPort].sort().join('-')}` : null,
    });
  }

  return packets;
}

export const SAMPLE_CAPTURES = [
  {
    id: 'web-sqli',
    name: 'Web Recon & SQLi Attack (corp_web.pcap)',
    description: 'Nmap SYN probe, HTTP login, and SQLMap Union/Boolean injection against 10.10.14.55.',
    packets: [
      {
        no: 1,
        time: '0.000000',
        src: '10.10.14.2',
        dst: '10.10.14.55',
        protocol: 'TCP',
        length: 58,
        srcPort: 51422,
        dstPort: 80,
        flags: 'SYN',
        info: '51422 → 80 [SYN] Seq=0 Win=1024 Len=0 MSS=1460',
        payload: '',
        streamId: 'stream-1',
      },
      {
        no: 2,
        time: '0.001420',
        src: '10.10.14.55',
        dst: '10.10.14.2',
        protocol: 'TCP',
        length: 60,
        srcPort: 80,
        dstPort: 51422,
        flags: 'SYN, ACK',
        info: '80 → 51422 [SYN, ACK] Seq=0 Ack=1 Win=64240 Len=0',
        payload: '',
        streamId: 'stream-1',
      },
      {
        no: 3,
        time: '0.002110',
        src: '10.10.14.2',
        dst: '10.10.14.55',
        protocol: 'HTTP',
        length: 214,
        srcPort: 51422,
        dstPort: 80,
        flags: 'PSH, ACK',
        info: 'GET /item.php?id=1 HTTP/1.1',
        payload: 'GET /item.php?id=1 HTTP/1.1\r\nHost: 10.10.14.55\r\nUser-Agent: Mozilla/5.0\r\nAccept: */*\r\n\r\n',
        streamId: 'stream-1',
      },
      {
        no: 4,
        time: '0.014800',
        src: '10.10.14.55',
        dst: '10.10.14.2',
        protocol: 'HTTP',
        length: 486,
        srcPort: 80,
        dstPort: 51422,
        flags: 'PSH, ACK',
        info: 'HTTP/1.1 200 OK (text/html)',
        payload: 'HTTP/1.1 200 OK\r\nServer: Apache/2.4.52 (Ubuntu)\r\nContent-Type: text/html\r\n\r\n<h1>Item #1: Router</h1>',
        streamId: 'stream-1',
      },
      {
        no: 5,
        time: '0.320100',
        src: '10.10.14.2',
        dst: '10.10.14.55',
        protocol: 'HTTP',
        length: 298,
        srcPort: 51428,
        dstPort: 80,
        flags: 'PSH, ACK',
        info: "GET /item.php?id=1' UNION SELECT 1,user(),database()-- - HTTP/1.1",
        payload: "GET /item.php?id=1'%20UNION%20SELECT%201,user(),database()--%20- HTTP/1.1\r\nHost: 10.10.14.55\r\nUser-Agent: sqlmap/1.8.4\r\n\r\n",
        streamId: 'stream-2',
      },
      {
        no: 6,
        time: '0.338900',
        src: '10.10.14.55',
        dst: '10.10.14.2',
        protocol: 'HTTP',
        length: 512,
        srcPort: 80,
        dstPort: 51428,
        flags: 'PSH, ACK',
        info: 'HTTP/1.1 200 OK (SQLi Data Leaked)',
        payload: 'HTTP/1.1 200 OK\r\nServer: Apache/2.4.52 (Ubuntu)\r\n\r\n<div>webapp@localhost | corp_portal</div>',
        streamId: 'stream-2',
      },
      {
        no: 7,
        time: '0.510000',
        src: '10.10.14.2',
        dst: '10.10.14.10',
        protocol: 'DNS',
        length: 78,
        srcPort: 44120,
        dstPort: 53,
        flags: '',
        info: 'Standard query 0x4b12 A corp.target.local',
        payload: 'Query: corp.target.local (Type A)',
        streamId: null,
      },
      {
        no: 8,
        time: '0.512400',
        src: '10.10.14.10',
        dst: '10.10.14.2',
        protocol: 'DNS',
        length: 94,
        srcPort: 53,
        dstPort: 44120,
        flags: '',
        info: 'Standard query response 0x4b12 A 10.10.14.55',
        payload: 'Answer: corp.target.local -> 10.10.14.55',
        streamId: null,
      },
    ],
  },
  {
    id: 'ad-smb',
    name: 'Active Directory & SMB Lateral Movement (ad_lan.pcap)',
    description: 'LLMNR broadcast poisoning, SMB2 share enumeration, and Kerberos TGS request.',
    packets: [
      {
        no: 1,
        time: '0.000000',
        src: '10.10.14.25',
        dst: '224.0.0.252',
        protocol: 'DNS',
        length: 68,
        srcPort: 5355,
        dstPort: 5355,
        flags: '',
        info: 'LLMNR Standard query A FILESRV02',
        payload: 'LLMNR Query: FILESRV02',
        streamId: null,
      },
      {
        no: 2,
        time: '0.002100',
        src: '10.10.14.2',
        dst: '10.10.14.25',
        protocol: 'DNS',
        length: 84,
        srcPort: 5355,
        dstPort: 5355,
        flags: '',
        info: 'LLMNR Poisoned Response: FILESRV02 -> 10.10.14.2',
        payload: 'Responder Spoofed Answer: FILESRV02 is at 10.10.14.2',
        streamId: null,
      },
      {
        no: 3,
        time: '0.045000',
        src: '10.10.14.25',
        dst: '10.10.14.2',
        protocol: 'SMB2',
        length: 312,
        srcPort: 49812,
        dstPort: 445,
        flags: 'PSH, ACK',
        info: 'Session Setup Request, NTLMSSP_AUTH, User: CORP\\jsmith',
        payload: 'NTLMSSP_AUTH Domain=CORP User=jsmith NetNTLMv2=1122334455667788:99aabbccddeeff...',
        streamId: 'stream-smb',
      },
      {
        no: 4,
        time: '0.180400',
        src: '10.10.14.2',
        dst: '10.10.14.10',
        protocol: 'TCP',
        length: 196,
        srcPort: 55104,
        dstPort: 88,
        flags: 'PSH, ACK',
        info: 'Kerberos TGS-REQ (SPN: MSSQLSvc/dc01.corp.local:1433)',
        payload: 'KRB5 TGS-REQ for MSSQLSvc/dc01.corp.local:1433',
        streamId: 'stream-krb',
      },
      {
        no: 5,
        time: '0.210000',
        src: '10.10.14.2',
        dst: '10.10.14.55',
        protocol: 'TLSv1.3',
        length: 1420,
        srcPort: 59120,
        dstPort: 443,
        flags: 'PSH, ACK',
        info: 'Application Data (BloodHound / Graph API)',
        payload: '[Encrypted TLSv1.3 Payload]',
        streamId: 'stream-tls',
      },
    ],
  },
];
