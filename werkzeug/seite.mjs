// Überträgt Aufbau und Gestaltung der App auf die Kompendium-HTML. Deren Datenblock (const LL= bis const pass=) bleibt unverändert.
// Aufruf: node werkzeug/seite.mjs <kompendium/index.html> [Zieldatei]   (Zieldatei außerhalb des Repos)
import fs from 'node:fs';
import path from 'node:path';

const [src, out = src] = process.argv.slice(2);
if (!src) { console.error('Aufruf: node werkzeug/seite.mjs <kompendium/index.html> [Zieldatei]'); process.exit(1); }
const repo = path.resolve(import.meta.dirname, '..');
if (!path.relative(repo, path.resolve(out)).startsWith('..')) { console.error('Zieldatei liegt im Repo. Inhalte gehören nicht ins öffentliche Repo.'); process.exit(1); }

const alt = fs.readFileSync(src, 'utf8'), a = alt.indexOf('const LL='), b = alt.indexOf('const pass=', a);
if (a < 0 || b < 0) throw Error('Datenblock (const LL= bis const pass=) nicht gefunden');
const suche = alt.match(/<meta name="claude:search"[^>]*>/)?.[0] ?? '';

let neu = fs.readFileSync(path.join(repo, 'index.html'), 'utf8')
  .replace(/<!--app-->[\s\S]*?<!--app-ende-->/g, '')
  .replace(/\/\*app\*\/[\s\S]*?\/\*app-ende\*\//g, '');
const ersetze = (was, durch) => { if (neu.split(was).length !== 2) throw Error(`Marke fehlt oder doppelt: ${was}`); neu = neu.replace(was, () => durch); };
ersetze('</title>', `</title>\n${suche}\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..700&display=swap">`);
const d = neu.indexOf('/*daten*/'), e = neu.indexOf('/*daten-ende*/');
if (d < 0 || e < 0) throw Error('Datenmarken in der App nicht gefunden');
neu = `${neu.slice(0, d)}// Weitere Leitlinie = weiteres Objekt in LL. recs: [Nr, Grad, Text, Seite, optional Evidenz/Konsens]; info: [Text, Seite]; kurz: [Text, [Empfehlungsnummern]]\n${alt.slice(a, b)}${neu.slice(e + '/*daten-ende*/'.length)}`;
const schluss = neu.lastIndexOf('}\n</script>');
neu = `${neu.slice(0, schluss)}start();\n${neu.slice(schluss)}`;
fs.writeFileSync(out, neu);
