"""Converte os artigos da planilha (export txt dos Google Docs) em JSON de blocos.
Uso: python3 -I scripts/build_content.py <artigos.json>
Saída: src/data/artigos/<slug>.json
"""
import json, re, sys, unicodedata, pathlib

SRC = sys.argv[1]
OUT = pathlib.Path(__file__).resolve().parent.parent / 'src' / 'data' / 'artigos'
OUT.mkdir(parents=True, exist_ok=True)

GAMES = {"Drop'em": 'drop-em', 'Cursed Crypt': 'cursed-crypt', 'Booze Bash': 'booze-bash',
         'Reign of Rome': 'reign-of-rome', 'Le Viking': 'le-viking', 'Pray For Three': 'pray-for-three',
         'Donny Dough': 'donny-dough', 'Marlin Masters': 'marlin-masters'}

def slugify(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode()
    s = re.sub(r"[^a-zA-Z0-9]+", '-', s.lower()).strip('-')
    return s[:70].rstrip('-')

# correções de colagem citadas no documento mestre (seção 8)
FIXES = [(r'validadedo', 'validade do'), (r'elegíveise', 'elegíveis e'), (r'retiradade', 'retirada de'),
         (r'depósitoexigido', 'depósito exigido'), (r'U888e\b', 'U888 e'), (r'\\\|', '|')]

def clean(t):
    for a, b in FIXES:
        t = re.sub(a, b, t)
    t = t.replace('’', "'")
    # tom editorial: sem exclamação
    t = re.sub(r'\s*!+', '.', t).replace('..', '.').replace('?.', '?').replace(':.', ':')
    return t.strip()

def is_caps(l):
    letters = [c for c in re.sub(r'\(.*?\)', '', l) if c.isalpha()]
    return letters and all(c.isupper() for c in letters) and len(l) < 40

HEADER_WORDS = {w.lower() for w in ['Slot', 'Jogo', 'Desenvolvedora', 'Provedor', 'RTP', 'Volatilidade', 'Aposta Mínima',
    'Multiplicador Máximo', 'Tema', 'Perfil Recomendado', 'Detalhe', 'Detalhes', 'Característica', 'Símbolo', 'Pagamento',
    'Aspecto', 'Critério', 'Grade', 'Ganho Máximo', 'Recurso', 'Valor']}

ALT = re.compile(r'^\[?\s*(alt[ -]?text|texto alternativo)\s*[:\]\-–]*\s*', re.I)

def is_short(l):
    return len(l) < 60 and not re.match(r'^(H\d|META|\[Alt|\d+\.\s|\*|•|∘)', l) and not l.rstrip().endswith(('.', ':', '?'))

def parse(txt):
    L = [l.strip() for l in txt.replace('\r', '').split('\n') if l.strip()]
    meta, blocks, i = {}, [], 0
    while i < len(L):
        l = L[i]
        m = re.match(r'^(META TITLE|META DESCRIPTION|H1|H2|H3):\s*(.*)$', l)
        if m:
            k, v = m.group(1), clean(m.group(2))
            if k == 'META TITLE': meta['title'] = v
            elif k == 'META DESCRIPTION': meta['description'] = v
            elif k == 'H1': meta['h1'] = v.rstrip('.')
            else: blocks.append({'t': k.lower(), 'x': v.rstrip('.')})
            i += 1; continue
        if re.fullmatch(r'STORYTELL(ER|ING)', l.upper().strip()) and i + 1 < len(L):
            blocks.append({'t': 'h2', 'x': 'Crônica: ' + clean(L[i + 1]).rstrip('.'), 'story': True}); i += 2; continue
        if re.fullmatch(r'[-_—=]{5,}', l.strip()):
            i += 1; continue
        if ALT.match(l):  # alt text (amarelo no doc): não vai no corpo, vai na imagem
            meta.setdefault('alts', []).append(ALT.sub('', l).strip(' ]')); i += 1; continue
        if is_short(l) and i + 3 < len(L) and all(is_short(x) for x in L[i:i + 4]):
            j = i
            while j < len(L) and is_short(L[j]): j += 1
            run = L[i:j]
            n = 0
            while n < len(run) and is_caps(run[n]): n += 1
            if n < 2:
                n = 0
                while n < len(run) and run[n].lower() in HEADER_WORDS: n += 1
            if n >= 2:
                head, body = [clean(x).title() if is_caps(x) else clean(x) for x in run[:n]], run[n:]
            else:
                n, head, body = 2, None, run
            rows = [[clean(x) for x in body[k:k + n]] for k in range(0, len(body) - len(body) % n, n)]
            if rows:
                i = i + n * len(rows) + (n if head else 0)
                if n == 2 and i + 1 < len(L) and is_short(L[i]) and not re.match(r'^(H\d|META)', L[i + 1]):
                    rows.append([clean(L[i]), clean(L[i + 1])]); i += 2
                blocks.append({'t': 'table', 'head': head, 'rows': rows})
                continue
        if re.match(r'^\*\s+', l) and l.rstrip().endswith(':') and i + 1 < len(L):
            items, j = [], i
            while j + 1 < len(L) and re.match(r'^\*\s+', L[j]):
                items.append([clean(re.sub(r'^\*\s+', '', L[j]).rstrip(':')), clean(L[j + 1])]); j += 2
            blocks.append({'t': 'dl', 'items': items}); i = j; continue
        if re.match(r'^(\d+)\.\s+', l):
            items, j = [], i
            while j < len(L) and re.match(r'^(\d+)\.\s+', L[j]):
                items.append(clean(re.sub(r'^\d+\.\s+', '', L[j]))); j += 1
            blocks.append({'t': 'ol', 'items': items}); i = j; continue
        if re.match(r'^(∘|•|\*)\s*', l):
            items, j = [], i
            while j < len(L) and re.match(r'^(∘|•|\*)\s*', L[j]):
                items.append(clean(re.sub(r'^(∘|•|\*)\s*', '', L[j]))); j += 1
            blocks.append({'t': 'ul', 'items': items}); i = j; continue
        blocks.append({'t': 'p', 'x': clean(l)}); i += 1
    return meta, blocks

def sections(blocks):
    """Agrupa blocos por H2. Primeiro grupo (sem H2) = introdução."""
    out, cur = [], {'h2': None, 'blocks': []}
    for b in blocks:
        if b['t'] == 'h2':
            out.append(cur); cur = {'h2': b['x'], 'blocks': []}
            if b.get('story'): cur['story'] = True
        else:
            cur['blocks'].append(b)
    out.append(cur)
    return out

def words(obj):
    return len(json.dumps(obj, ensure_ascii=False).split())

GUIA_KEYS = ('caracter', 'recursos', 'como jogar', 'estrat', 'pergunt', 'faq')
MUNDO_KEYS = ('tema', 'símbolos', 'simbolos', 'semelhantes', 'vale a pena')

arts = json.load(open(SRC, encoding='utf-8'))
index = []
for a in arts:
    meta, blocks = parse(a['txt'])
    secs = sections(blocks)
    title = a['title']
    if title in GAMES:
        slug = GAMES[title]
        intro = secs[0]['blocks']
        guia = [s for s in secs[1:] if s['h2'] and any(k in s['h2'].lower() for k in GUIA_KEYS)]
        mundo = [s for s in secs[1:] if s['h2'] and any(k in s['h2'].lower() for k in MUNDO_KEYS)]
        faq = []
        for s in guia:
            if any(k in s['h2'].lower() for k in ('pergunt', 'faq')):
                bl = s['blocks']
                for k, b in enumerate(bl):
                    if b['t'] == 'h3':
                        ans = []
                        for c in bl[k + 1:]:
                            if c['t'] == 'h3': break
                            if c['t'] == 'p': ans.append(c['x'])
                        faq.append({'q': b['x'], 'a': ' '.join(ans)})
        data = {'slug': slug, 'tipo': 'jogo', 'meta': meta, 'intro': intro,
                'guia': [s for s in guia if not any(k in s['h2'].lower() for k in ('pergunt', 'faq'))],
                'mundo': mundo, 'faq': faq}
        (OUT / f'{slug}.json').write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')
        index.append({'slug': slug, 'tipo': 'jogo', 'titulo': title,
                      'w_guia': words(intro) + words(data['guia']) + words(faq), 'w_mundo': words(mundo)})
    else:
        slug = slugify(meta.get('h1') or title)
        data = {'slug': slug, 'tipo': 'artigo', 'titulo': title, 'meta': meta, 'secoes': secs}
        (OUT / f'{slug}.json').write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')
        index.append({'slug': slug, 'tipo': 'artigo', 'titulo': title, 'w': words(secs)})

(OUT.parent / 'artigos-index.json').write_text(json.dumps(index, ensure_ascii=False, indent=1), encoding='utf-8')
for r in index: print(r)
