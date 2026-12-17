// Vitrine: as mesmas demos em todos os sites, na mesma ordem (conversão → novidade → resto).
import { SITE, AFF, jogos } from './site.js';
import { todos } from './catalogo.js';
import { jogosNet, href } from './jogosnet.js';
const ORDEM = ['fortune-rabbit', 'sweet-bonanza', 'gates-of-olympus', 'wild-bandito', 'dragon-hatch', 'ratinho-sortudo', 'reign-of-rome', 'le-viking', 'cursed-crypt', 'donny-dough', 'drop-em', 'booze-bash', 'pray-for-three', 'marlin-masters'];
const paginaDe = Object.fromEntries(jogosNet.filter((p) => p.demo).map((p) => [p.demo, href(p)]));
const hacksaw = new Set(jogos.map((j) => j.slug));
export const linkGuia = (slug) => paginaDe[slug] || (hacksaw.has(slug) && SITE.fam !== 'jogos' ? `${SITE.jogosBase}${slug}/` : undefined);
export const affCom = (conteudo) => `${AFF}&utm_content=${encodeURIComponent(conteudo)}`;
const pos = (s) => { const i = ORDEM.indexOf(s); return i < 0 ? 99 : i; };
export const vitrine = [...todos].sort((a, b) => pos(a.slug) - pos(b.slug)).map((d) => ({ ...d, href: linkGuia(d.slug) }));
