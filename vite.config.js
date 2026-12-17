import http from 'node:http';
import https from 'node:https';
import tls from 'node:tls';
import dns from 'node:dns/promises';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

function normalizeTarget(raw) {
  const trimmed = (raw || '').trim();
  if (!trimmed) return null;
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    return new URL(withProto);
  } catch {
    return null;
  }
}

function probeHttp(targetUrl) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const isHttps = targetUrl.protocol === 'https:';
    const client = isHttps ? https : http;

    const req = client.request(
      targetUrl,
      {
        method: 'GET',
        timeout: 8000,
        rejectUnauthorized: false,
        headers: {
          'User-Agent': 'Kali-Arsenal-ServerCheck/1.0',
          Accept: 'text/html,application/json,*/*',
        },
      },
      (res) => {
        const latencyMs = Date.now() - start;
        let tlsInfo = null;

        if (isHttps && res.socket && typeof res.socket.getPeerCertificate === 'function') {
          const cert = res.socket.getPeerCertificate();
          const proto = typeof res.socket.getProtocol === 'function' ? res.socket.getProtocol() : null;
          const authorized = res.socket.authorized;
          const authError = res.socket.authorizationError || null;
          if (cert && Object.keys(cert).length > 0) {
            tlsInfo = {
              protocol: proto,
              authorized,
              authError,
              subject: cert.subject?.CN || null,
              issuer: cert.issuer?.O || cert.issuer?.CN || null,
              validFrom: cert.valid_from || null,
              validTo: cert.valid_to || null,
            };
          }
        }

        // Drain response body without buffering large payloads
        res.resume();
        resolve({
          statusCode: res.statusCode,
          statusMessage: res.statusMessage,
          latencyMs,
          headers: res.headers,
          tls: tlsInfo,
        });
      }
    );

    req.on('timeout', () => {
      req.destroy(new Error('Request timed out after 8000ms'));
    });

    req.on('error', (err) => {
      reject(err);
    });

    req.end();
  });
}

async function resolveDns(hostname) {
  const result = { a: [], aaaa: [], mx: [], txt: [], ns: [] };
  const safe = async (fn) => {
    try {
      return await fn();
    } catch {
      return [];
    }
  };
  const [a, aaaa, mx, txt, ns] = await Promise.all([
    safe(() => dns.resolve4(hostname)),
    safe(() => dns.resolve6(hostname)),
    safe(() => dns.resolveMx(hostname)),
    safe(() => dns.resolveTxt(hostname)),
    safe(() => dns.resolveNs(hostname)),
  ]);
  result.a = a;
  result.aaaa = aaaa;
  result.mx = mx.map((m) => `${m.exchange} (pri ${m.priority})`);
  result.txt = txt.map((t) => t.join(''));
  result.ns = ns;
  return result;
}

function serverProbePlugin() {
  return {
    name: 'kali-server-probe',
    configureServer(server) {
      server.middlewares.use('/api/check-server', async (req, res) => {
        const reqUrl = new URL(req.url, 'http://localhost');
        const target = reqUrl.searchParams.get('target');
        const parsed = normalizeTarget(target);

        res.setHeader('Content-Type', 'application/json');

        if (!parsed) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: 'Invalid target URL or hostname' }));
          return;
        }

        try {
          const [httpResult, dnsResult] = await Promise.allSettled([
            probeHttp(parsed),
            resolveDns(parsed.hostname),
          ]);

          const payload = {
            target: parsed.href,
            hostname: parsed.hostname,
            protocol: parsed.protocol.replace(':', ''),
            checkedAt: new Date().toISOString(),
            mode: 'live-server-probe',
            dns: dnsResult.status === 'fulfilled' ? dnsResult.value : null,
            http: httpResult.status === 'fulfilled' ? httpResult.value : null,
            httpError: httpResult.status === 'rejected' ? httpResult.reason?.message : null,
          };

          res.statusCode = 200;
          res.end(JSON.stringify(payload));
        } catch (err) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: err.message || 'Probe failed' }));
        }
      });
    },
  };
}

// Unused tls import guard for Node TLS constants if needed later
void tls;

export default defineConfig({
  plugins: [react(), serverProbePlugin()],
});
