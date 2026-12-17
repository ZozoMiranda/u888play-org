// Regra da rede: todo item do manifesto existe em todos os sites (texto adaptado por site).
// Uso: node scripts/paridade.mjs            -> matriz + pendências
//      node scripts/paridade.mjs --estrito  -> sai com erro se os sites tiverem quantidades diferentes
import { readFileSync, readdirSync } from 'node:fs';
const R = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url)));
const M = R('../src/data/rede/manifesto.json');
const SITES = ['guia', 'mundo', 'jogos', 'brasil', 'play'];
const tem = Object.fromEntries(SITES.map((s) => [s, new Set()]));
// legado guia/mundo: 8 jogos Hacksaw em todos os dois; artigos do mundo
for (const j of R('../src/data/jogos.json')) { tem.guia.add(j.slug); tem.mundo.add(j.slug); }
const dirA = new URL('../src/data/artigos/', import.meta.url);
for (const f of readdirSync(dirA)) { const a = R('../src/data/artigos/' + f); if (a.tipo === 'artigo') tem.mundo.add(a.slug); }
const dirJ = new URL('../src/data/jogosnet/', import.meta.url);
for (const f of readdirSync(dirJ)) { const p = R('../src/data/jogosnet/' + f); tem[p.site || 'jogos'].add(p.id || p.slug); }
const itens = [...M.jogos.map((i) => ['jogo', i]), ...M.artigos.map((i) => ['artigo', i])];
const pend = [];
console.log('site     jogos  artigos  total  faltam');
for (const s of SITES) {
  const j = M.jogos.filter((i) => tem[s].has(i)).length, a = M.artigos.filter((i) => tem[s].has(i)).length;
  const falta = itens.filter(([, i]) => !tem[s].has(i)).map(([t, i]) => `${s}:${i}`);
  pend.push(...falta);
  console.log(`${s.padEnd(8)} ${String(j).padStart(2)}/${M.jogos.length}   ${String(a).padStart(2)}/${M.artigos.length}    ${String(j + a).padStart(3)}    ${falta.length}`);
}
const iguais = new Set(SITES.map((s) => itens.filter(([, i]) => tem[s].has(i)).length)).size === 1;
console.log(iguais ? 'OK: todos os sites com a mesma quantidade.' : `PENDENTE: ${pend.length} versões faltando.`);
if (process.argv.includes('--json')) console.log(JSON.stringify(pend));
if (process.argv.includes('--estrito') && !iguais) process.exit(1);
