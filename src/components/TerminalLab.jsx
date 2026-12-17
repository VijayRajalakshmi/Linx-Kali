import { useEffect, useRef, useState } from 'react';
import { Terminal as TerminalIcon, Trash2, Play } from 'lucide-react';

const LAB_FILES = {
  'notes.txt': 'Engagement Target: 10.10.14.55 (corp.target.local)\nScope: Web App + SSH + MySQL audit\nWordlist: /usr/share/wordlists/rockyou.txt',
  'users.txt': 'admin\njsmith\ndevops\nsvc_backup',
  'scope.md': '# Authorized Lab Scope\n- 10.10.14.55 (Ubuntu 22.04 LTS)\n- Services: 22/tcp SSH, 80/tcp Apache, 3306/tcp MySQL',
};

const QUICK_COMMANDS = [
  'help',
  'nmap -sV -sC 10.10.14.55',
  'whatweb -a 3 http://10.10.14.55',
  'gobuster dir -u http://10.10.14.55 -w /usr/share/wordlists/dirb/common.txt',
  'nikto -h http://10.10.14.55',
  'sqlmap -u "http://10.10.14.55/item.php?id=1" --dbs --batch',
  'hydra -l admin -P rockyou.txt ssh://10.10.14.55 -t 8 -f',
  'searchsploit apache 2.4.52',
];

function simulateCommand(rawInput) {
  const cmdLine = rawInput.trim();
  if (!cmdLine) return [];

  const cleaned = cmdLine.startsWith('sudo ') ? cmdLine.slice(5).trim() : cmdLine;
  const [bin, ...args] = cleaned.split(/\s+/);
  const rest = args.join(' ');

  switch (bin.toLowerCase()) {
    case 'help':
      return [
        'KALI // ARSENAL — Simulated Training Terminal (Target: 10.10.14.55)',
        'Available simulated commands:',
        '  nmap <target>        Simulate TCP port & service scan',
        '  whatweb <url>        Fingerprint web server & CMS stack',
        '  gobuster <args>      Simulate directory brute-force',
        '  nikto <args>         Simulate web vulnerability scan',
        '  sqlmap <args>        Simulate SQL injection enumeration',
        '  hydra <args>         Simulate SSH/login brute-force',
        '  searchsploit <term>  Search simulated Exploit-DB index',
        '  ls | cat <file>      Inspect lab workspace files (notes.txt, users.txt, scope.md)',
        '  ifconfig | whoami    Show simulated attacker network & user',
        '  clear                Clear terminal output',
      ];

    case 'whoami':
      return ['kali'];

    case 'id':
      return ['uid=1000(kali) gid=1000(kali) groups=1000(kali),27(sudo),142(wireshark)'];

    case 'pwd':
      return ['/home/kali/engagements/corp_lab'];

    case 'ls':
      return ['notes.txt   scope.md   users.txt   scan_full.xml'];

    case 'cat': {
      const file = args[0];
      if (!file) return ['Usage: cat <filename>'];
      if (LAB_FILES[file]) return LAB_FILES[file].split('\n');
      return [`cat: ${file}: No such file or directory`];
    }

    case 'ifconfig':
    case 'ip':
      return [
        'eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500',
        '        inet 192.168.56.101  netmask 255.255.255.0  broadcast 192.168.56.255',
        'tun0: flags=4305<UP,POINTOPOINT,RUNNING,NOARP,MULTICAST>  mtu 1500',
        '        inet 10.10.14.2  netmask 255.255.0.0  destination 10.10.14.2',
      ];

    case 'nmap':
      return [
        `Starting Nmap 7.95 ( https://nmap.org ) — simulated lab`,
        `Nmap scan report for corp.target.local (${args.find((a) => /^\d+\./.test(a)) || '10.10.14.55'})`,
        'Host is up (0.018s latency).',
        'Not shown: 997 closed tcp ports (reset)',
        'PORT     STATE SERVICE VERSION',
        '22/tcp   open  ssh     OpenSSH 8.9p1 Ubuntu 3ubuntu0.6',
        '80/tcp   open  http    Apache httpd 2.4.52 ((Ubuntu))',
        '|_http-title: Corp Portal - Login',
        '3306/tcp open  mysql   MySQL 8.0.36-0ubuntu0.22.04.1',
        '',
        'Nmap done: 1 IP address (1 host up) scanned in 2.41 seconds',
      ];

    case 'whatweb':
      return [
        `http://10.10.14.55 [200 OK] Apache[2.4.52], Country[RESERVED][ZZ], HTML5, HTTPServer[Ubuntu Linux][Apache/2.4.52 (Ubuntu)], IP[10.10.14.55], JQuery[3.6.0], PHP[8.1.2], Title[Corp Portal - Login]`,
      ];

    case 'gobuster':
      return [
        '===============================================================',
        'Gobuster v3.6 — simulated lab',
        '===============================================================',
        '[+] Url:                     http://10.10.14.55',
        '[+] Wordlist:                /usr/share/wordlists/dirb/common.txt',
        '[+] Status codes:            200,204,301,302,307,401,403',
        '===============================================================',
        '/index.php            (Status: 200) [Size: 4182]',
        '/login.php            (Status: 200) [Size: 2890]',
        '/admin                (Status: 301) [Size: 312] [--> http://10.10.14.55/admin/]',
        '/backup.zip           (Status: 200) [Size: 148920]',
        '/item.php             (Status: 200) [Size: 1940]',
        'Finished',
      ];

    case 'nikto':
      return [
        '- Nikto v2.5.0 — simulated lab',
        '+ Target IP:          10.10.14.55',
        '+ Target Port:        80',
        '+ Server: Apache/2.4.52 (Ubuntu)',
        '+ /: The anti-clickjacking X-Frame-Options header is not present.',
        '+ /: The X-Content-Type-Options header is not set.',
        '+ /backup.zip: Potentially sensitive archive found in web root.',
        '+ /admin/: Admin directory found without IP restriction.',
        '+ 1 host(s) tested',
      ];

    case 'sqlmap':
      return [
        '        ___',
        '       __H__',
        ' ___ ___["]_____ ___ ___  {1.8.4#stable}',
        '|_ -| . [(]     | .\'| . |',
        '|___|_  [)]_|_|_|__,|  _|',
        '      |_|V...       |_|   https://sqlmap.org',
        '',
        '[INFO] testing connection to the target URL',
        "[INFO] GET parameter 'id' appears to be 'MySQL >= 5.0.12 AND time-based blind' injectable",
        '[INFO] fetching database names',
        'available databases [3]:',
        '[*] corp_portal',
        '[*] information_schema',
        '[*] mysql',
      ];

    case 'hydra':
      return [
        'Hydra v9.5 (c) 2023 by van Hauser/THC — simulated lab',
        '[DATA] attacking ssh://10.10.14.55:22/',
        '[22][ssh] host: 10.10.14.55   login: admin   password: Password123!',
        '1 of 1 target successfully completed, 1 valid password found',
      ];

    case 'searchsploit':
      return [
        `---------------------------------------------------- ---------------------------------`,
        ` Exploit Title                                      |  Path`,
        `---------------------------------------------------- ---------------------------------`,
        `Apache 2.4.x - Simulated Demo Advisory              | linux/remote/50383.py`,
        `---------------------------------------------------- ---------------------------------`,
        `Search query: "${rest || 'all'}"`,
      ];

    case 'msfvenom':
      return [
        '[-] No platform was selected, choosing Msf::Module::Platform::Linux from the payload',
        '[-] No arch selected, selecting arch: x64 from the payload',
        'No encoder specified, outputting raw payload',
        'Payload size: 74 bytes',
        'Final size of elf file: 194 bytes',
        'Saved as: payload.elf (simulated)',
      ];

    default:
      return [
        `[sim] Executed: ${cmdLine}`,
        `Note: Browser-based sandbox simulates core Kali tools (nmap, gobuster, nikto, sqlmap, hydra, whatweb, searchsploit). Type 'help' for commands.`,
      ];
  }
}

export function TerminalLab({ queuedCommand }) {
  const [history, setHistory] = useState(() => {
    const base = [
      {
        type: 'system',
        text: 'KALI // ARSENAL Interactive Lab Terminal (Sandboxed Training Environment)',
      },
      {
        type: 'system',
        text: "Type 'help' for supported commands or click a quick-run preset below.",
      },
    ];
    if (queuedCommand && queuedCommand.trim()) {
      const trimmed = queuedCommand.trim();
      const outputLines = simulateCommand(trimmed);
      return [
        ...base,
        { type: 'cmd', text: trimmed },
        ...outputLines.map((line) => ({ type: 'out', text: line })),
      ];
    }
    return base;
  });
  const [input, setInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState(() =>
    queuedCommand && queuedCommand.trim() ? [queuedCommand.trim()] : []
  );
  const [historyIdx, setHistoryIdx] = useState(-1);
  const bodyRef = useRef(null);
  const inputRef = useRef(null);

  const runCommand = (cmd) => {
    const trimmed = cmd.trim();
    if (!trimmed) return;

    if (trimmed === 'clear') {
      setHistory([]);
      setInput('');
      return;
    }

    const outputLines = simulateCommand(trimmed);
    setHistory((prev) => [
      ...prev,
      { type: 'cmd', text: trimmed },
      ...outputLines.map((line) => ({ type: 'out', text: line })),
    ]);
    setCmdHistory((prev) => [trimmed, ...prev.slice(0, 30)]);
    setHistoryIdx(-1);
    setInput('');
  };

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [history]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      runCommand(input);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length > 0 && historyIdx < cmdHistory.length - 1) {
        const nextIdx = historyIdx + 1;
        setHistoryIdx(nextIdx);
        setInput(cmdHistory[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx > 0) {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setInput(cmdHistory[nextIdx]);
      } else {
        setHistoryIdx(-1);
        setInput('');
      }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="panel" style={{ padding: '16px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <TerminalIcon size={20} color="#34d399" />
              Simulated Kali Lab Terminal
            </h2>
            <p className="section-sub" style={{ marginBottom: 0 }}>
              Practice reconnaissance, web fuzzing, SQLi, and brute-force workflows safely against virtual host{' '}
              <code style={{ color: 'var(--accent-cyan)' }}>10.10.14.55</code>.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setHistory([])}
          >
            <Trash2 size={13} />
            Clear Console
          </button>
        </div>

        {/* Quick presets */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 14 }}>
          {QUICK_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              className="pill-btn"
              onClick={() => runCommand(cmd)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
            >
              <Play size={10} color="#34d399" />
              {cmd.split(' ').slice(0, 2).join(' ')}
            </button>
          ))}
        </div>
      </div>

      <div
        className="terminal-window"
        onClick={() => inputRef.current?.focus()}
      >
        <div className="terminal-header">
          <div className="terminal-dots">
            <span style={{ background: '#f87171' }} />
            <span style={{ background: '#fbbf24' }} />
            <span style={{ background: '#34d399' }} />
          </div>
          <span>kali@arsenal: ~/engagements/corp_lab</span>
          <span style={{ color: 'var(--accent-emerald)' }}>LAB-TARGET: 10.10.14.55</span>
        </div>

        <div className="terminal-body" ref={bodyRef}>
          {history.map((entry, idx) => {
            if (entry.type === 'cmd') {
              return (
                <div key={idx} style={{ marginTop: 6 }}>
                  <span className="terminal-prompt">┌──(kali㉿arsenal)-[~/corp_lab]</span>
                  <div>
                    <span className="terminal-prompt">└─$ </span>
                    <span style={{ color: '#f8fafc', fontWeight: 600 }}>{entry.text}</span>
                  </div>
                </div>
              );
            }
            if (entry.type === 'system') {
              return (
                <div key={idx} style={{ color: '#38bdf8' }}>
                  {entry.text}
                </div>
              );
            }
            return (
              <div key={idx} style={{ whiteSpace: 'pre-wrap', color: '#cbd5e1' }}>
                {entry.text || '\u00A0'}
              </div>
            );
          })}

          <div className="terminal-input-row" style={{ marginTop: 10 }}>
            <span className="terminal-prompt">kali@arsenal:~$</span>
            <input
              ref={inputRef}
              type="text"
              className="terminal-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Enter command (e.g. nmap -sV 10.10.14.55)..."
              aria-label="Kali terminal command input"
              autoFocus
            />
          </div>
        </div>
      </div>
    </div>
  );
}
