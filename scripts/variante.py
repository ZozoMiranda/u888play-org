"""Converte uma variante escrita em texto (conteudo/variantes/<site>/<id>.md) em src/data/jogosnet/<site>-<id>.json.
Formato: cabeçalho entre '---' (site, id, slug, tipo, demo, nome, title, description, h1), depois o corpo:
  ## H2  |  ### H3 (no FAQ vira pergunta)  |  - item  |  1. item  |  | a | b | (1ª linha = cabeçalho)  |  parágrafo
Uso: python3 -I scripts/variante.py conteudo/variantes            (converte tudo)"""
import json, re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'src' / 'data' / 'jogosnet'
PROIBIDO = re.compile(r'(?i)\b(ganh(e|ar) sempre|garantid[oa]s?|lucro certo|hor[aá]rios? pagantes?(?! n)|minutos? pagantes?|sinais? (de|para) entrada|rob[oô] (de|para) aposta|alt[ -]?text)')
def conv(src):
    txt = src.read_text(encoding='utf-8')
    _, head, body = txt.split('---', 2)
    h = {}
    for l in head.strip().split('\n'):
        k, v = l.split(':', 1); h[k.strip()] = v.strip()
    secs, cur, tab = [], {'h2': None, 'blocks': []}, None
    def push(b):
        cur['blocks'].append(b)
    for raw in body.strip().split('\n'):
        l = raw.rstrip()
        if not l.strip(): tab = None; continue
        if l.startswith('|'):
            cells = [c.strip() for c in l.strip('|').split('|')]
            if tab is None: tab = {'t': 'table', 'head': cells, 'rows': []}; push(tab)
            else: tab['rows'].append(cells)
            continue
        tab = None
        if l.startswith('## '):
            if cur['blocks'] or cur['h2']: secs.append(cur)
            cur = {'h2': l[3:].strip(), 'blocks': []}
            if cur['h2'].lower().startswith('crônica:'): cur['story'] = True
        elif l.startswith('### '): push({'t': 'h3', 'x': l[4:].strip()})
        elif l.startswith('- '):
            b = cur['blocks'][-1] if cur['blocks'] and cur['blocks'][-1]['t'] == 'ul' else None
            if b: b['items'].append(l[2:].strip())
            else: push({'t': 'ul', 'items': [l[2:].strip()]})
        elif re.match(r'^\d+\. ', l):
            b = cur['blocks'][-1] if cur['blocks'] and cur['blocks'][-1]['t'] == 'ol' else None
            it = re.sub(r'^\d+\. ', '', l).strip()
            if b: b['items'].append(it)
            else: push({'t': 'ol', 'items': [it]})
        else: push({'t': 'p', 'x': l.strip()})
    secs.append(cur)
    d = {'site': h['site'], 'id': h['id'], 'slug': h.get('slug', h['id']), 'tipo': h['tipo'], 'demo': h.get('demo') or None,
         'nome': h['nome'], 'meta': {'title': h['title'], 'description': h['description'], 'h1': h['h1']}, 'secoes': secs}
    if h.get('og'): d['og'] = h['og']
    corpo = json.dumps(d, ensure_ascii=False)
    bad = [m.group(0) for m in PROIBIDO.finditer(corpo)]
    words = len(re.sub(r'[{}\[\]":,]', ' ', ' '.join(b.get('x', '') + ' '.join(map(str, b.get('items', []))) + ' '.join(' '.join(r) for r in b.get('rows', [])) for s in secs for b in s['blocks'])).split())
    (OUT / f"{d['site']}-{d['id']}.json").write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding='utf-8')
    return d['site'], d['id'], words, bad
if __name__ == '__main__':
    base = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / 'conteudo' / 'variantes')
    for f in sorted(base.rglob('*.md')):
        s, i, w, bad = conv(f)
        print(f'{s:7} {i:45} {w:5} palavras' + (f'  ATENÇÃO: {bad}' if bad else ''))
