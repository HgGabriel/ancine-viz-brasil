// Modo demonstração: responde às chamadas da API com dados de exemplo.
// A API original (Flask no Google App Engine) foi desligada depois da apresentação,
// então o painel intercepta o fetch e devolve respostas no mesmo formato do backend.
// Os números são ilustrativos: seguem a ordem de grandeza do mercado, mas não são oficiais.

type Params = URLSearchParams;
type Handler = (params: Params) => unknown;

export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE !== 'false';

const UFS: Array<[string, string, number]> = [
  ['SP', 'São Paulo', 1124], ['RJ', 'Rio de Janeiro', 396], ['MG', 'Minas Gerais', 342],
  ['PR', 'Paraná', 218], ['RS', 'Rio Grande do Sul', 204], ['SC', 'Santa Catarina', 162],
  ['BA', 'Bahia', 148], ['GO', 'Goiás', 132], ['PE', 'Pernambuco', 126], ['DF', 'Distrito Federal', 118],
  ['CE', 'Ceará', 104], ['ES', 'Espírito Santo', 82], ['PA', 'Pará', 78], ['AM', 'Amazonas', 64],
  ['MT', 'Mato Grosso', 58], ['MS', 'Mato Grosso do Sul', 52], ['MA', 'Maranhão', 44], ['RN', 'Rio Grande do Norte', 40],
  ['PB', 'Paraíba', 38], ['AL', 'Alagoas', 30], ['PI', 'Piauí', 28], ['SE', 'Sergipe', 24],
  ['RO', 'Rondônia', 20], ['TO', 'Tocantins', 14], ['AP', 'Amapá', 10], ['AC', 'Acre', 8], ['RR', 'Roraima', 6],
];

const BILHETERIA = [
  { ano: 2019, publico_total: 176_400_000, renda_total: 2_800_000_000 },
  { ano: 2020, publico_total: 39_300_000, renda_total: 620_000_000 },
  { ano: 2021, publico_total: 53_200_000, renda_total: 950_000_000 },
  { ano: 2022, publico_total: 95_100_000, renda_total: 1_810_000_000 },
  { ano: 2023, publico_total: 114_600_000, renda_total: 2_340_000_000 },
  { ano: 2024, publico_total: 125_300_000, renda_total: 2_680_000_000 },
];

// Distribuidoras fictícias
const DISTRIBUIDORAS = [
  ['Aurora Filmes', 'estrangeiro', 31_200_000, 38], ['Horizonte Distribuição', 'estrangeiro', 24_800_000, 31],
  ['Estrela Polar', 'estrangeiro', 18_900_000, 22], ['Cinema Atlântico', 'estrangeiro', 14_300_000, 19],
  ['Vento Sul Filmes', 'nacional', 6_100_000, 17], ['Pátio Cultural', 'nacional', 4_700_000, 24],
  ['Lume Distribuidora', 'estrangeiro', 4_200_000, 15], ['Rio Grande Filmes', 'nacional', 3_300_000, 21],
  ['Maré Alta Cinema', 'nacional', 2_600_000, 12], ['Tela Viva', 'estrangeiro', 2_100_000, 11],
  ['Sertão Filmes', 'nacional', 1_500_000, 14], ['Ipê Distribuição', 'nacional', 1_100_000, 9],
  ['Farol Filmes', 'estrangeiro', 900_000, 8], ['Cais do Porto', 'nacional', 640_000, 10],
] as const;

const TIPOS = [['Ficção', 182], ['Documentário', 141], ['Animação', 23], ['Série', 31], ['Outros', 12]] as const;
const ANOS_OBRAS = [
  [2015, 312], [2016, 338], [2017, 351], [2018, 367], [2019, 389],
  [2020, 241], [2021, 276], [2022, 334], [2023, 362], [2024, 389],
] as const;
const PAISES = [['Portugal', 18], ['França', 14], ['Argentina', 11], ['Alemanha', 7], ['Uruguai', 6], ['Espanha', 5], ['Chile', 4], ['Itália', 3]] as const;
const GENEROS = [['Comédia', 48, 412_000], ['Drama', 96, 86_000], ['Documentário', 71, 21_000], ['Animação', 9, 233_000], ['Suspense', 14, 158_000], ['Romance', 12, 197_000]] as const;

// Títulos fictícios para as tabelas
const T1 = ['O Último', 'A Casa do', 'Noites de', 'Entre o', 'Caminho do', 'Memórias do', 'A Voz do', 'Depois do', 'O Silêncio do', 'Cartas ao'];
const T2 = ['Verão', 'Rio', 'Sertão', 'Mar', 'Inverno', 'Farol', 'Vento', 'Morro', 'Cais', 'Quintal', 'Trem', 'Litoral'];

function seeded(n: number) {
  const x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

const OBRAS = Array.from({ length: 120 }, (_, i) => {
  const tipo = TIPOS[Math.floor(seeded(i) * 4)][0];
  const ano = 2015 + Math.floor(seeded(i + 500) * 10);
  const copro = seeded(i + 900) < 0.18;
  const pais = PAISES[Math.floor(seeded(i + 1300) * PAISES.length)][0];
  return {
    cpb: `B${String(ano).slice(2)}${String(1000 + i * 37).padStart(6, '0')}`,
    titulo: `${T1[i % T1.length]} ${T2[(i * 7) % T2.length]}`,
    ano_producao: ano,
    tipo_obra: tipo,
    duracao_minutos: tipo === 'Série' ? 45 : tipo === 'Documentário' ? 72 + Math.floor(seeded(i + 40) * 30) : 85 + Math.floor(seeded(i + 40) * 40),
    coproducao_internacional: copro,
    paises_coproducao: copro ? ['Brasil', pais] : ['Brasil'],
    pais_parceiro: copro ? pais : undefined,
    publico_total: Math.round(2_000 + seeded(i + 77) ** 3 * 900_000),
    renda_total: Math.round((2_000 + seeded(i + 77) ** 3 * 900_000) * 19.5),
  };
});

function paginate<T>(rows: T[], params: Params, fallbackSize = 10) {
  const per = Number(params.get('per_page') || params.get('limit') || fallbackSize);
  const page = Number(params.get('page') || 1);
  const total = rows.length;
  const total_pages = Math.max(1, Math.ceil(total / per));
  return {
    success: true,
    data: rows.slice((page - 1) * per, page * per),
    metadata: { pagination: { total, page, per_page: per, total_pages, has_next: page < total_pages, has_prev: page > 1 } },
  };
}

function ranking(params: Params) {
  const tipo = params.get('tipo');
  const rows = DISTRIBUIDORAS.filter(([, t]) => !tipo || t === tipo).map(([nome, , publico, filmes], i) => ({
    rank: i + 1,
    distribuidora: nome,
    publico_total: publico,
    total_publico: publico,
    renda_total: Math.round(publico * 20.8),
    total_renda: Math.round(publico * 20.8),
    total_filmes: filmes,
  }));
  return paginate(rows, params, 10);
}

function obras(params: Params, onlyCopro = false) {
  const tipo = params.get('work_type');
  const ano = params.get('year');
  const rows = OBRAS.filter((o) => (!onlyCopro || o.coproducao_internacional) && (!tipo || o.tipo_obra === tipo) && (!ano || o.ano_producao === Number(ano)))
    .sort((a, b) => b.ano_producao - a.ano_producao);
  return paginate(rows, params, 15);
}

const totalCopro = PAISES.reduce((s, [, q]) => s + q, 0);

const routes: Record<string, Handler> = {
  '/estatisticas/market_share': () => ({
    success: true,
    data: [
      { tipo_filme: 'Brasileiro', publico_total: 12_900_000, renda_total: 228_000_000 },
      { tipo_filme: 'Estrangeiro', publico_total: 112_400_000, renda_total: 2_452_000_000 },
    ],
  }),
  '/estatisticas/ranking_distribuidoras': ranking,
  '/estatisticas/salas_por_uf': () => ({
    success: true,
    data: UFS.map(([uf, nome_uf, total_salas]) => ({ uf, nome_uf, total_salas, total_complexos: Math.round(total_salas / 4.2) })),
  }),
  '/estatisticas/bilheteria_anual': () => ({ success: true, data: BILHETERIA }),
  '/estatisticas/desempenho_genero_br': () => ({
    success: true,
    data: GENEROS.map(([genero, total_filmes, publico_medio]) => ({ genero, total_filmes, publico_medio })),
  }),
  '/producao/estatisticas': () => ({
    success: true,
    data: {
      total_obras: ANOS_OBRAS.reduce((s, [, q]) => s + q, 0),
      obras_por_tipo: TIPOS.map(([tipo, quantidade]) => ({ tipo, quantidade })),
      obras_por_ano: ANOS_OBRAS.map(([ano, quantidade]) => ({ ano, quantidade, total: quantidade })),
      ano_pico_producao: 2024,
      crescimento_anual_medio: 2.4,
    },
  }),
  '/producao/obras': (p) => obras(p),
  '/producao/coproducoes': (p) => obras(p, true),
  '/producao/coproducoes/estatisticas': () => ({
    success: true,
    data: {
      total_coproducoes: totalCopro,
      taxa_coproducao: 7.8,
      principais_paises_parceiros: PAISES.map(([pais, quantidade]) => ({ pais, quantidade })),
      comparacao_performance: {
        coproducoes: { publico_medio: 64_000, renda_media: 1_250_000 },
        nacionais: { publico_medio: 41_000, renda_media: 790_000 },
      },
    },
  }),
  '/lancamentos/estatisticas': () => ({
    success: true,
    data: {
      tendencias_anuais: [...BILHETERIA].reverse().map((b, i) => ({
        ano: b.ano,
        total_lancamentos: 420 - i * 18,
        lancamentos_nacionais: 168 - i * 6,
        lancamentos_estrangeiros: 252 - i * 12,
        percentual_nacional: 40,
        crescimento_publico: i === 0 ? 9.3 : 0,
      })),
    },
  }),
  '/lancamentos/recentes': (p) => paginate(
    OBRAS.slice(0, 20).map((o, i) => ({ ...o, tipo_lancamento: i % 3 === 0 ? 'NACIONAL' : 'ESTRANGEIRO', distribuidora: DISTRIBUIDORAS[i % DISTRIBUIDORAS.length][0] })),
    p, 10,
  ),
};

function routeFor(url: URL): Handler | undefined {
  const match = url.pathname.match(/\/api(?:\/v1)?(\/.*)$/);
  if (!match) return undefined;
  const path = match[1].replace(/\/$/, '');
  return routes[path];
}

export function installDemoApi() {
  if (!DEMO_MODE || typeof window === 'undefined') return;
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const raw = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    let url: URL;
    try {
      url = new URL(raw, window.location.origin);
    } catch {
      return realFetch(input, init);
    }
    const isApi = /\/api(\/v1)?\//.test(url.pathname) && (url.origin !== window.location.origin || url.pathname.startsWith('/api/'));
    if (!isApi) return realFetch(input, init);

    // pequena espera para o painel mostrar o carregamento como faria com a API real
    await new Promise((r) => setTimeout(r, 250 + Math.random() * 250));
    const handler = routeFor(url);
    if (!handler) {
      return new Response(JSON.stringify({ success: false, error: 'Endpoint sem dados de exemplo' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response(JSON.stringify(handler(url.searchParams)), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  };
}
