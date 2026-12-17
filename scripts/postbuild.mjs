// Pós-build: regra da rede = TODAS as páginas indexadas (só a 404 fica fora). Páginas < 700 palavras só geram aviso. sitemap, robots, IndexNow key e auditoria de aceite (seção 14/15).
import { readFileSync, writeFileSync, readdirSync, statSync, rmSync, copyFileSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { SITES } from '../src/lib/sites.mjs';

const id = process.env.SITE_ID || 'guia';
const S = SITES[id];
const dist = `dist/${id}`;
const MIN = 700;
// isolamento por site: só as fontes, favicons e tokens deste site vão para o build
for (const dir of ['fonts', 'fav']) for (const o of Object.keys(SITES)) if (o !== id) rmSync(`${dist}/${dir}/${o}`, { recursive: true, force: true });
if (existsSync(`${dist}/fav/${id}/favicon.ico`)) copyFileSync(`${dist}/fav/${id}/favicon.ico`, `${dist}/favicon.ico`);
const outrosTokens = { guia: 'Guia Fraunces', mundo: 'Mundo Grotesk', jogos: 'Jogos Anton', brasil: 'Brasil Archivo', play: 'Play Chakra' };
const files = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p); } })(dist);

const strip = (h) => h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ');
const rows = [], erros = [], sitemap = [];
for (const f of files) {
  let h = readFileSync(f, 'utf8');
  const rel = '/' + relative(dist, f).replace(/index\.html$/, '').replace(/\\/g, '/');
  for (const [o, fam] of Object.entries(outrosTokens)) if (o !== id && h.includes(fam)) throw new Error(`Token de outro site (${o}) em ${rel}`);
  const main = (h.match(/<main[^>]*>([\s\S]*)<\/main>/) || [, ''])[1].replace(/<section class="vit"[\s\S]*?<\/section>/g, ' ');
  const words = strip(main).split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
  const is404 = rel.startsWith('/404');
  let noindex = /name="robots" content="noindex/.test(h);
  if (!is404 && noindex) throw new Error(`Regra: toda página indexada. ${rel} está com noindex.`);
  if (!is404 && words < MIN) {
    console.warn(`AVISO: ${rel} tem ${words} palavras (< ${MIN}). Página fica indexada; vale reforçar o texto.`);
  }
  // auditoria
  const title = (h.match(/<title>([^<]*)<\/title>/) || [, ''])[1];
  const desc = (h.match(/<meta name="description" content="([^"]*)"/) || [, ""])[1].replace(/&(#\d+|[a-z]+);/gi, "x");
  const h1s = (h.match(/<h1[\s>]/g) || []).length;
  if (h1s !== 1) erros.push(`${rel}: ${h1s} H1`);
  if (/<iframe/i.test(h)) erros.push(`${rel}: iframe no HTML inicial`);
  for (const img of h.match(/<img [^>]*>/g) || []) if (!/ width=/.test(img) || !/ height=/.test(img) || !/ alt=/.test(img)) erros.push(`${rel}: img sem width/height/alt ${img.slice(0, 80)}`);
  for (const a of h.match(/<a [^>]*href="https:\/\/u888\.com[^"]*"[^>]*>/g) || []) if (!/rel="sponsored nofollow noopener"/.test(a) || !/target="_blank"/.test(a)) erros.push(`${rel}: link comercial sem rel/target`);
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch { erros.push(`${rel}: JSON-LD inválido`); } }
  const tl = [...title].length, dl = [...desc].length;
  if (!is404 && (tl > 60 || dl > 155)) erros.push(`${rel}: title ${tl} / description ${dl}`);
  if (/!/.test(strip(main).replace(/<!--[\s\S]*?-->/g, ''))) erros.push(`${rel}: exclamação no texto`);
  rows.push({ url: rel, words, noindex, tl, dl });
  if (!noindex && !is404) sitemap.push(rel);
}
const today = new Date().toISOString().slice(0, 10);
writeFileSync(`${dist}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap.sort().map((u) => `  <url><loc>${S.url}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(`${dist}/sitemap-index.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${S.url}/sitemap.xml</loc><lastmod>${today}</lastmod></sitemap></sitemapindex>\n`);
const BOTS = ["GPTBot", "ChatGPT-User", "OAI-SearchBot", "ClaudeBot", "Claude-Web", "anthropic-ai", "CCBot", "Google-Extended", "PerplexityBot", "Bytespider", "Applebot-Extended", "meta-externalagent"];
writeFileSync(`${dist}/robots.txt`, `User-agent: *\nAllow: /\n\n${BOTS.map((b) => `User-agent: ${b}\nDisallow: /\n`).join('\n')}\nSitemap: ${S.url}/sitemap-index.xml\n`);
writeFileSync(`${dist}/manifest.webmanifest`, JSON.stringify({ name: S.nome, short_name: S.nome, lang: 'pt-BR', start_url: '/', display: 'standalone', background_color: { guia: '#0A0708', mundo: '#07090A' }[id] || S.bg, theme_color: { guia: '#E2405A', mundo: '#B8E023' }[id] || S.cor, icons: [{ src: '/favicon.png', sizes: '512x512', type: 'image/png' }] }));
// IndexNow (Bing/Yandex): chave pública servida na raiz
const INDEXNOW = 'a3f1c9e27b5d4e8f9c0b1d2e3f4a5b6c';
writeFileSync(`${dist}/${INDEXNOW}.txt`, INDEXNOW);
writeFileSync(`dist/urls-${id}.txt`, sitemap.sort().map((u) => S.url + u).join('\n') + '\n');
writeFileSync(`dist/report-${id}.json`, JSON.stringify({ rows, erros }, null, 1));
console.log(`\n[${id}] ${rows.length} páginas · ${sitemap.length} no sitemap · ${rows.filter((r) => r.noindex).length} noindex`);
for (const r of rows.sort((a, b) => a.url.localeCompare(b.url))) console.log(`${r.noindex ? 'NOINDEX' : 'index  '} ${String(r.words).padStart(5)}  t${r.tl} d${r.dl}  ${r.url}`);
console.log(erros.length ? `\nERROS (${erros.length}):\n` + erros.join('\n') : '\nSem erros de aceite.');
