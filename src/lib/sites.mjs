
export const SITES = {
  guia: {
    id: 'guia', url: 'https://guiau888.com', ga: 'G-ECERCC68WX', dominio: 'guiau888.com', nome: 'Guia U888',
    jogosBase: '/jogos/', jogosLabel: 'Jogos', artigosBase: '/artigos/', artigosLabel: 'Artigos',
    og: '/img/og/og-guia-u888.webp',
    nav: [['Cadastro', '/cadastro/'], ['Depósito', '/deposito/'], ['Saque PIX', '/saque-pix/'], ['Bônus', '/bonus/'], ['Jogos', '/jogos/'], ['Artigos', '/artigos/']],
  },
  mundo: {
    id: 'mundo', url: 'https://mundou888.com', ga: 'G-6ZQV5FMYMZ', dominio: 'mundou888.com', nome: 'Mundo U888',
    jogosBase: '/slots/', jogosLabel: 'Slots', artigosBase: '/design/', artigosLabel: 'Design',
    og: '/img/og/og-mundo-u888.webp',
    nav: [['Slots', '/slots/'], ['Design', '/design/'], ['Demos grátis', '/#demos'], ['Como avaliar', '/#avaliar'], ['FAQ', '/#faq']],
  },
  jogos: {
    id: 'jogos', fam: 'jogos', url: 'https://u888jogos.net', ga: 'G-6G348Y8T37', dominio: 'u888jogos.net', nome: 'Jogos U888',
    jogosBase: '/', jogosLabel: 'Jogos',
    og: '/img/og/og-jogos-u888.webp', hero: '/img/hero-jogos.webp', heroAlt: 'Arte oficial dos slots Wild Bandito e Dragon Hatch, da PG Soft, e Sweet Bonanza, da Pragmatic Play', heroH1: 'Como jogar slots: <em>guia completo</em> para quem está começando', bg: '#0B0814', cor: '#F2B33D',
    nav: [['Wild Bandito', '/wild-bandito/'], ['Sweet Bonanza', '/sweet-bonanza/'], ['Dragon Hatch', '/dragon-hatch/'], ['Free spins', '/slots-com-free-spins/'], ['Jogo responsável', '/jogo-responsavel/']],
  },
  brasil: {
    id: 'brasil', fam: 'jogos', url: 'https://u888brasil.net', ga: 'G-TPGZPN29JL', dominio: 'u888brasil.net', nome: 'U888 Brasil',
    jogosBase: '/', jogosLabel: 'Jogos', hero: '/img/hero-brasil.webp', heroAlt: 'Arte oficial do slot Fortune Rabbit, da PG Soft',
    og: '/img/og/og-brasil-u888.webp', bg: '#100A0C', cor: '#FF6060',
    nav: [['Apostas online', '/'], ['Aviator', '/aviator/'], ['Fortune Rabbit', '/fortune-rabbit/'], ['Demos grátis', '/#demos'], ['Jogo responsável', '/jogo-responsavel/']],
  },
  play: {
    id: 'play', fam: 'jogos', url: 'https://u888play.org', ga: 'G-3V7H1G1F93', dominio: 'u888play.org', nome: 'U888 Play',
    jogosBase: '/', jogosLabel: 'Jogos', hero: '/img/hero-play.webp', heroAlt: 'Zeus, personagem do slot Gates of Olympus, da Pragmatic Play',
    og: '/img/og/og-play-u888.webp', bg: '#070B14', cor: '#78CDFF',
    nav: [['Slots de Zeus', '/'], ['Ratinho Sortudo', '/ratinho-sortudo/'], ['Demos grátis', '/#demos'], ['Jogo responsável', '/jogo-responsavel/']],
  },
};
// páginas de conta vivem no Guia; o Mundo aponta para lá
export const GUIA = 'https://guiau888.com';

// link comercial: u888.com com UTM de origem por domínio (trocar por link de afiliado com sub-ID quando houver)
export const affFor = (id) => `https://u888.com/?utm_source=${{ guia: 'guiau888', mundo: 'mundou888', jogos: 'u888jogos', brasil: 'u888brasil', play: 'u888play' }[id]}&utm_medium=seo&utm_campaign=editorial`;
