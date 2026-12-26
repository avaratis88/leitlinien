// Erzeugt leitlinien-inhalte.txt und leitlinien.json aus der Kompendium-HTML.
// Aufruf: node werkzeug/export.mjs <index.html> <Zielordner>   (Zielordner außerhalb des Repos)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const [src, out] = process.argv.slice(2);
if (!src || !out) { console.error('Aufruf: node werkzeug/export.mjs <index.html> <Zielordner>'); process.exit(1); }
const repo = path.resolve(import.meta.dirname, '..');
if (!path.relative(repo, path.resolve(out)).startsWith('..')) { console.error('Zielordner liegt im Repo. Inhalte gehören nicht ins öffentliche Repo.'); process.exit(1); }

const html = fs.readFileSync(src, 'utf8');
const a = html.indexOf('const LL='), b = html.indexOf('const pass=', a);
if (a < 0 || b < 0) throw Error('Datenblock (const LL= bis const pass=) nicht gefunden');

// nd() liefert hier keinen HTML-Text, sondern eine Marke auf den Knoten
const nodes = [];
const nd = (n, c, t, d = '', e = [], o = [], w = '') => { nodes.push([n, c, t, d, e, o, w]); return `\u0001${nodes.length - 1}\u0002`; };
const { LL, SYN, GR, FG, VERLAUF } = vm.runInNewContext(html.slice(a, b) + ';({LL,SYN,GR,FG,VERLAUF})', { nd });

// Raster eines Ablaufs: Knoten = Array, Spalte = {col:[Knoten]}, Leerfeld = null
function raster(a) {
  const re = /\s+|<div class="col">|<\/div>|<i><\/i>|\u0001(\d+)\u0002/y, s = a.html(), root = [];
  let cur = root;
  for (let p = 0; p < s.length; p = re.lastIndex) {
    re.lastIndex = p;
    const m = re.exec(s);
    if (!m) throw Error(`${a.t}: unbekanntes Markup bei „${s.slice(p, p + 60)}“`);
    if (m[1]) cur.push(nodes[m[1]]);
    else if (m[0] === '<i></i>') cur.push(null);
    else if (m[0] === '</div>') cur = root;
    else if (m[0][0] === '<') { const c = { col: [] }; root.push(c); cur = c.col; }
  }
  return root;
}

const ll = LL.map(({ anlage, ablauf, ...l }) => ({
  ...l,
  ablauf: ablauf.map(a => {
    const { html, ...x } = a, url = a.a ? a.url || anlage(a.a) : undefined;
    return { ...x, url, raster: raster(a) };
  }),
}));

const stand = new Date(Math.floor(fs.statSync(src).mtimeMs / 1000) * 1000).toISOString().replace('.000', '');
const txt = JSON.stringify({ format: 1, stand, ll, syn: SYN, gr: GR, fg: FG, verlauf: VERLAUF });
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'leitlinien-inhalte.txt'), txt);
fs.writeFileSync(path.join(out, 'leitlinien.json'), JSON.stringify({ stand, bytes: Buffer.byteLength(txt) }));
console.log(`${ll.length} Leitlinien, ${ll.reduce((n, l) => n + l.kap.reduce((m, k) => m + k.recs.length, 0), 0)} Empfehlungen, Stand ${stand}, ${Buffer.byteLength(txt)} Bytes`);
