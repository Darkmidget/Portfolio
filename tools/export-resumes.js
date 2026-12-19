'use strict';

const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const ROLES_PATH = path.join(ROOT, 'src', 'data', 'roles.json');
const OUT_DIR = path.join(ROOT, 'resources', 'resumes');

const OUTPUT_NAMES = {
  multidisciplinary: 'Vincent_Ho_Resume_Multidisciplinary.pdf',
  robotics: 'Vincent_Ho_Resume_Robotics.pdf',
  'embedded-hw': 'Vincent_Ho_Resume_Embedded_Hardware.pdf',
  'semiconductor-rf': 'Vincent_Ho_Resume_Semiconductor_RF.pdf',
  'software-ai': 'Vincent_Ho_Resume_Software_AI.pdf'
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp'
};

const BROWSER_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
];

function findBrowser() {
  for (const candidate of BROWSER_CANDIDATES) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

function parseArgs(argv) {
  let role = null;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--role' && argv[i + 1]) {
      role = argv[++i];
    }
  }
  return { role };
}

function startStaticServer() {
  const server = http.createServer((req, res) => {
    const cleanUrl = (req.url || '/').split('?')[0];
    const relPath = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
    const filePath = path.resolve(ROOT, relPath);

    if (!filePath.startsWith(ROOT)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      res.end(data);
    });
  });

  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

function runBrowser(browser, args, timeoutMs = 30000) {
  return new Promise((resolve) => {
    const child = spawn(browser, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let stderr = '';
    let settled = false;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        child.kill('SIGKILL');
        resolve({ status: 1, stderr: `${stderr}\nTimed out after ${timeoutMs}ms` });
      }
    }, timeoutMs);

    child.stderr.on('data', chunk => { stderr += chunk.toString(); });
    child.on('error', err => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve({ status: 1, stderr: err.message });
      }
    });
    child.on('close', code => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve({ status: code ?? 1, stderr });
      }
    });
  });
}

function countPdfPages(pdfPath) {
  const buf = fs.readFileSync(pdfPath);
  const matches = buf.toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g);
  return matches ? matches.length : 0;
}

async function main() {
  const { role: requestedRole } = parseArgs(process.argv.slice(2));
  const browser = findBrowser();
  if (!browser) {
    console.error('Error: Could not find Chrome or Edge executable.');
    process.exit(1);
  }

  const rolesConfig = JSON.parse(fs.readFileSync(ROLES_PATH, 'utf8')).roles || [];
  const targetRoles = requestedRole
    ? rolesConfig.filter(r => r.id === requestedRole)
    : rolesConfig;

  if (targetRoles.length === 0) {
    console.error(`Error: Unknown role "${requestedRole}".`);
    process.exit(1);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'resume-pdf-'));
  const { server, port } = await startStaticServer();
  let hasFailure = false;

  try {
    const results = [];
    for (const role of targetRoles) {
      const fileName = OUTPUT_NAMES[role.id] || `Vincent_Ho_Resume_${role.id}.pdf`;
      const outPath = path.join(OUT_DIR, fileName);
      const url = `http://127.0.0.1:${port}/resume.html?role=${encodeURIComponent(role.id)}&nophone=1`;

      const res = await runBrowser(browser, [
        '--headless=new',
        '--disable-gpu',
        '--disable-extensions',
        '--no-first-run',
        '--no-default-browser-check',
        `--user-data-dir=${userDataDir}`,
        '--no-pdf-header-footer',
        '--virtual-time-budget=5000',
        `--print-to-pdf=${outPath}`,
        url
      ], 45000);

      if (res.status !== 0 || !fs.existsSync(outPath)) {
        hasFailure = true;
        console.error(`[${role.id}] failed:`, res.stderr.trim());
        results.push({ role: role.id, output: fileName, kb: 0, pages: 0, status: 'FAILED' });
        continue;
      }

      const stat = fs.statSync(outPath);
      const pages = countPdfPages(outPath);
      const kb = Math.round(stat.size / 1024);
      if (stat.size === 0 || pages !== 1) hasFailure = true;
      console.log(`[${role.id}] -> resources/resumes/${fileName} (${kb} KB, ${pages} page${pages === 1 ? '' : 's'})`);
      results.push({
        role: role.id,
        output: `resources/resumes/${fileName}`,
        kb,
        pages,
        status: pages === 1 && stat.size > 0 ? 'OK' : 'CHECK'
      });
    }

    console.table(results);
  } finally {
    server.close();
    fs.rmSync(userDataDir, { recursive: true, force: true });
  }

  if (hasFailure) {
    process.exit(1);
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
