// sjb-presupuesto-pdf: imprime un HTML a PDF con Chrome (CDP) usando plantillas de encabezado y pie.
// Autor: Daniel "Cancrexo" Prol <cancrexo@gmail.com>
// Uso: node print.mjs <html> <plantillas.json> <salida.pdf>
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const [htmlPath, tplPath, outPath] = process.argv.slice(2);
const tpl = JSON.parse(readFileSync(tplPath, 'utf8'));
const port = 9333;
const perfil = mkdtempSync(join(process.env.TMPDIR || tmpdir(), 'chrome-'));
const chrome = spawn('google-chrome', ['--headless=new', `--remote-debugging-port=${port}`,
    `--user-data-dir=${perfil}`, '--no-first-run', '--disable-gpu', 'about:blank'], { stdio: 'ignore' });

const espera = (ms) => new Promise(r => setTimeout(r, ms));
let target;
for (let i = 0; i < 50 && !target; i++) {
    try {
        const lista = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
        target = lista.find(t => t.type === 'page');
    } catch { await espera(200); }
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r));
let id = 0;
const pendientes = new Map();
const eventos = [];
ws.addEventListener('message', (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pendientes.has(d.id)) { pendientes.get(d.id)(d); pendientes.delete(d.id); }
    else if (d.method) eventos.push(d.method);
});
const cdp = (method, params = {}) => new Promise((res) => {
    const n = ++id; pendientes.set(n, res); ws.send(JSON.stringify({ id: n, method, params }));
});

await cdp('Page.enable');
await cdp('Page.navigate', { url: 'file://' + resolve(htmlPath) });
for (let i = 0; i < 100 && !eventos.includes('Page.loadEventFired'); i++) await espera(100);
await espera(500);

const mm = (v) => v / 25.4;
const r = await cdp('Page.printToPDF', {
    paperWidth: mm(210), paperHeight: mm(297),
    marginTop: mm(57), marginBottom: mm(30), marginLeft: mm(18), marginRight: mm(15),
    displayHeaderFooter: true, headerTemplate: tpl.header, footerTemplate: tpl.footer,
    printBackground: true, preferCSSPageSize: false,
});
if (!r.result) { console.error(JSON.stringify(r.error)); process.exit(1); }
writeFileSync(outPath, Buffer.from(r.result.data, 'base64'));
ws.close();
chrome.kill();
console.log('PDF generado:', outPath);
