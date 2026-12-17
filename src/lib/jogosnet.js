// Páginas do u888jogos.net (textos da Lara). Utilitários de FAQ e ficha.
const all = import.meta.glob('../data/jogosnet/*.json', { eager: true });
import { SITE } from './site.js';
export const paginas = Object.values(all).map((m) => m.default).filter((p) => (p.site || 'jogos') === SITE.id);
export const home = paginas.find((p) => p.tipo === 'home');
export const internas = paginas.filter((p) => p.tipo !== 'home');
export const jogosNet = internas.filter((p) => p.tipo === 'jogo');
const isFaq = (h) => /pergunt|faq/i.test(h || '');
export function faqDe(p) {
  const s = p.secoes.find((x) => isFaq(x.h2));
  if (!s) return [];
  const out = [];
  s.blocks.forEach((b, k) => {
    if (b.t !== 'h3') return;
    const a = [];
    for (const c of s.blocks.slice(k + 1)) { if (c.t === 'h3') break; if (c.t === 'p') a.push(c.x); }
    if (a.length) out.push({ q: b.x, a: a.join(' ') });
  });
  return out;
}
export const semFaq = (p) => p.secoes.filter((x) => !isFaq(x.h2));
export function ficha(p) {
  for (const s of p.secoes) for (const b of s.blocks) if (b.t === 'table' && b.head && /caracter/i.test(b.head[0])) return Object.fromEntries(b.rows);
  return {};
}
export const nomeCurto = (p) => p.nome || (p.meta.h1 || '').split(/[:(]/)[0].replace(/ na u888$/i, '').replace(/ slot$/i, '').trim();
export const href = (x) => (SITE.fam === 'jogos' ? `/${x.slug}/` : `${x.tipo === 'jogo' ? SITE.jogosBase : SITE.artigosBase}${x.slug}/`);
export const jogosArt = internas.filter((p) => p.tipo === 'artigo');
export const homeLabel = () => (home ? nomeCurto(home) : 'Início');
