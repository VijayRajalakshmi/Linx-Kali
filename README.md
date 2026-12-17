# Linx-Kali (KALI // ARSENAL)

A comprehensive React cybersecurity & penetration testing workbench covering Kali Linux tools across all 14 official metapackage categories.

## Features

- **14-Category Kali Arsenal**: Searchable catalog of Kali Linux tools with MITRE ATT&CK mappings, risk ratings, `apt` package names, flags reference, and field examples.
- **Server Check & Security Audit Report**: Live HTTP/HTTPS endpoint probe (`/api/check-server` via Vite dev middleware) for status codes, latency, TLS certificate trust/issuer, DNS records (`A`, `AAAA`, `MX`, `TXT`, `NS`), OWASP security headers audit, 0–100 security score/grade, and exportable Markdown, HTML, and JSON reports.
- **Interactive Command Builder**: Dynamic flag & parameter studio for `nmap`, `nikto`, `gobuster`, `sqlmap`, `hydra`, and `msfvenom`.
- **Simulated Kali Lab Terminal**: Browser-sandboxed terminal (`kali@arsenal:~$`) for practicing workflows against a virtual lab target (`10.10.14.55`).
- **Pentest Methodology Playbooks**: Interactive engagement checklists with persistent progress and linked Kali tools.
- **Field Utilities**: Reverse shell generator, Base64/URL/Hex/ROT13 encoder/decoder, hash type identifier, and high-value ports reference.

## Quick Start

```bash
npm install
npm run dev
```

## Build & Lint

```bash
npm run lint
npm run build
```
