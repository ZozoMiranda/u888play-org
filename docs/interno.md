# Documentação interna

Não publicar. Detalhes técnicos de conteúdo, demos e pós-build.

## Rotas
- **guiau888.com**: `/`, `/jogos/` + 8 análises de jogabilidade, `/cadastro/`, `/deposito/`, `/saque-pix/`, `/bonus/`, `/jogo-responsavel/`, `/sobre/`, `/metodologia/`, `/termos/`, `/privacidade/`.
- **mundou888.com**: `/`, `/slots/` + 8 análises de direção de arte, `/design/` + 10 comparativos, páginas institucionais. Links de conta apontam para o Guia.
- Cada artigo da planilha foi dividido: jogabilidade no Guia, arte/som/símbolos no Mundo. Sem texto duplicado entre domínios.

- **u888jogos.net** (SITE_ID=jogos, repo ZozoMiranda/u888jogos-net): Home = guia "Como jogar slots" + demos; `/wild-bandito/`, `/sweet-bonanza/`, `/dragon-hatch/` (demo jogável) e `/slots-com-free-spins/`. Textos da Lara (Google Docs), convertidos por `python3 -I scripts/build_jogosnet.py <pasta_txt>` para `src/data/jogosnet/`. GA4 G-6G348Y8T37.

## Conteúdo
- `src/data/jogos.json`: ficha dos 8 jogos (gameId, version, RTP etc.). Campo ausente aparece como "Não publicado".
- `src/data/editorial.json`: blocos editoriais A (Guia), B (Mundo), V (leitura visual) e F (ficha visual).
- `src/data/artigos/*.json`: gerado por `python3 -I scripts/build_content.py artigos.json` a partir do export dos Google Docs.
- `src/data/paginas.js`: páginas de apoio e institucionais.

## Demos
- Fonte principal: `static-live.hacksawgaming.com/<gameId>/<version>/index.html` com `mode=2&token=demo&partner=demo`, `language=pt`, `currency=BRL`, `channel` por viewport e `env=rgs-demo`. A URL mínima do documento (só `mode/token/partner`) **trava no carregamento**; a completa foi testada em 13/12/2026.
- Fallback: demoslotsfun.com (PT; Drop'em só existe na versão EN). Timeout de 15s na fonte principal e 8s no fallback.
- Zero iframe no HTML inicial; `<dialog>` com foco devolvido e iframe removido ao fechar; sandbox sem `allow-popups`.
- Versões mudam sem aviso: conferir `https://static-live.hacksawgaming.com/<gameId>/version.json`, atualizar `jogos.json` e rodar `node scripts/demo-encode.mjs`.
- Os endereços não aparecem em texto no site. `scripts/demo-encode.mjs` lê `jogos.json` e grava `src/demo/*.ts`: host (pontos trocados por `~`), caminho e query (ordem embaralhada + parâmetro inerte `_r`) em módulos separados, cada um com XOR (chave em `k.ts`) e base64. `mount.ts` monta a URL só no clique. Fallback no mesmo esquema (`e.ts`).
- `src/demo/` é gerado: não editar à mão. Sem source map em produção (`vite.build.sourcemap: false`); scripts JS ficam embutidos no HTML (`assetsInlineLimit` para .js).

- Demos extras (PG Soft e Pragmatic, só no u888jogos.net): `src/data/demos-extra.json` (URL principal + reserva demoslotsfun). Mesmo esquema de codificação; `a.ts` guarda os hosts e o índice `hi` de cada jogo.
- Arte oficial capturada da tela de abertura das demos oficiais (crédito "Arte oficial © estúdio").

## Pós-build (`scripts/postbuild.mjs`)
- Conta palavras do `<main>`; abaixo de 700 recebe `noindex, follow` e sai do sitemap.
- Gera `sitemap.xml`, `sitemap-index.xml`, `robots.txt`, `manifest.webmanifest` e `dist/report-<id>.json`.
- Auditoria: 1 H1, sem iframe, img com width/height/alt, links comerciais com `rel="sponsored nofollow noopener"`, JSON-LD válido, title ≤ 60, description ≤ 155, sem exclamação.

## Estado em 13/12/2026
- guia: 20 páginas, 15 indexáveis. mundo: 27 páginas, 22 indexáveis.
- Em `noindex` até chegar o texto do cliente: `/sobre/`, `/metodologia/`, `/termos/`, `/privacidade/`.

## 16/12/2026
- mundou888: artigo do Dragon Hatch renomeado para `/design/como-jogar-dragon-hatch-em-2026-dicas-dragoes-e-rtp/` (sem "minutos pagantes"); redirect 301 da URL antiga no `vercel.json`.
- IndexNow: chave pública `a3f1c9e27b5d4e8f9c0b1d2e3f4a5b6c.txt` na raiz; lista de URLs em `dist/urls-<id>.txt`.

## Pendências
1. Link de afiliado final com sub-ID (`src/lib/sites.mjs`, constante `AFF`).
2. Texto jurídico de termos e privacidade.
3. Teste das demos em 4G.
4. Logo em SVG (hoje PNG/WebP derivado do arquivo enviado; variante escura só troca o preto por branco).

## 16/12 (noite): u888brasil.net, u888play.org e catálogo de demos

- Família "jogos": `fam: 'jogos'` em `src/lib/sites.mjs`. Os sites jogos, brasil e play usam HomeJogos/JogosPage. Cada página em `src/data/jogosnet/*.json` tem `site` (sem campo = jogos).
- Novos: `npm run build:brasil` → dist/brasil (u888brasil.net, GA4 G-TPGZPN29JL) e `npm run build:play` → dist/play (u888play.org, GA4 G-3V7H1G1F93). Textos da Lara via `scripts/build_novos.py <pasta_txt>` (aplica ajustes de conformidade e conserta tabelas de 3 colunas).
- Demos novas (`src/data/demos-extra.json`): Fortune Rabbit (PG gi=1543462), Ratinho Sortudo/Lucky Mouse (Pragmatic vs10forwildly), Gates of Olympus (Pragmatic vs20olympgate). Aviator sem iframe (a demo da Spribe exige sessão do operador).
- Catálogo (`src/components/DemoCatalogo.astro`, `src/lib/catalogo.js`): todas as 14 demos em todos os sites. Link para guia só quando a página existe no mesmo site; nunca link entre sites da rede. Textos continuam exclusivos por site (cards da Lara no Pipefy).
- Parser: linha `STORYTELLING` vira seção "Crônica: …" (antes caía dentro do FAQ e do schema FAQ).
- Imagens: arte oficial capturada das demos (tela de abertura), crédito "Arte oficial © estúdio". Nada gerado por IA com personagens ou logos dos jogos.

## Regras da rede (17/12)

1. **Paridade:** todos os sites têm os mesmos jogos e artigos. Lista oficial em `src/data/rede/manifesto.json` (15 jogos + 14 artigos). A Lara escreve o texto base; cada site recebe uma versão adaptada com estilo próprio (sem cópia): guia = prático, mundo = arte/design, jogos = iniciante, brasil = resumo com números e orçamento, play = narrativa do tema. Um item novo só vai ao ar quando estiver em todos os sites. Conferência: `node scripts/paridade.mjs`.
2. **Alt text:** linhas "Alt Text:" (marcadas em amarelo no doc) nunca vão para o corpo. O parser guarda em `meta.alts` e a primeira vira o `alt` da imagem do jogo.
3. **Indexação:** todas as páginas são indexadas (só a 404 fica fora). O pós-build falha se alguma página sair com noindex e só avisa quando a página tem menos de 700 palavras.

Variantes: escritas em `conteudo/variantes/<site>/<id>.md` e convertidas com `python3 -I scripts/variante.py conteudo/variantes` para `src/data/jogosnet/<site>-<id>.json`. Em guiau888 os jogos novos ficam em `/jogos/<slug>/` e os artigos em `/artigos/<slug>/`; no mundou888, `/slots/<slug>/` e `/design/<slug>/`.
