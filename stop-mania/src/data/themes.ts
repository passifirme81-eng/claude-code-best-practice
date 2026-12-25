import type { CategoryId, Theme } from '../types'

export const CATEGORIES: Record<CategoryId, { label: string; color: string }> = {
  natureza: { label: 'Natureza', color: '#0b8a4b' },
  comida: { label: 'Comes e bebes', color: '#c2410c' },
  lugares: { label: 'Lugares', color: '#0a62b5' },
  gente: { label: 'Gente', color: '#b4236a' },
  telas: { label: 'Telas e cultura', color: '#3d3fb0' },
  casa: { label: 'Casa', color: '#8a5a00' },
  diaadia: { label: 'Dia a dia', color: '#00707f' },
  esporte: { label: 'Esporte e jogos', color: '#c81e2b' },
  brasil: { label: 'Brasil', color: '#14713a' },
  criativo: { label: 'Soltar a imaginação', color: '#a3257e' },
  meus: { label: 'Temas da turma', color: '#12263a' },
}

const LIBRARY: Partial<Record<CategoryId, string[]>> = {
  natureza: [
    'Animais', 'Animais marinhos', 'Aves', 'Insetos', 'Flores', 'Árvores e plantas',
    'Raças de cachorro', 'Animais de fazenda', 'Animais selvagens', 'Répteis e anfíbios',
    'Fenômenos da natureza', 'Coisas do espaço',
  ],
  comida: [
    'Frutas', 'Comidas e pratos', 'Bebidas', 'Doces e sobremesas', 'Verduras e legumes',
    'Temperos', 'Sabores de sorvete', 'Sabores de pizza', 'Ingredientes de bolo', 'Lanches',
    'Comidas de festa', 'Coisas de churrasco',
  ],
  lugares: [
    'Países', 'Cidades', 'Capitais', 'Cidades turísticas', 'Rios, mares e lagos',
    'Lugares para passear', 'Lojas e comércios', 'Pontos turísticos', 'Lugares para lua de mel',
    'Lugares com muito barulho',
  ],
  gente: [
    'Profissões', 'Famosos', 'Nomes femininos', 'Nomes masculinos', 'Sobrenomes', 'Apelidos',
    'Partes do corpo', 'Qualidades de uma pessoa', 'Defeitos de uma pessoa', 'Sentimentos',
    'Personagens históricos', 'Parentes e família',
  ],
  telas: [
    'Cantores', 'Atores', 'Filmes', 'Séries', 'Novelas', 'Personagens', 'Desenhos animados',
    'Super-heróis e vilões', 'Músicas', 'Bandas e grupos', 'Livros', 'Aplicativos',
    'Programas de TV', 'Ritmos e estilos musicais', 'Instrumentos musicais', 'Youtubers e influenciadores',
  ],
  casa: [
    'Objetos de casa', 'Eletrodomésticos', 'Coisas da cozinha', 'Coisas do banheiro',
    'Coisas do quarto', 'Móveis', 'Ferramentas', 'Produtos de limpeza', 'Coisas que quebram fácil',
    'Coisas que se perdem em casa',
  ],
  diaadia: [
    'Cores', 'Marcas', 'Veículos', 'Marcas de carro', 'Roupas e acessórios', 'Coisas encontradas na escola',
    'Coisas encontradas no supermercado', 'Coisas encontradas na praia', 'Coisas encontradas no hospital',
    'Coisas encontradas na farmácia', 'Coisas dentro da bolsa', 'Coisas de escritório',
    'Matérias e áreas de estudo', 'Meios de transporte', 'Brinquedos', 'Coisas para levar em viagem',
    'Presentes', 'Remédios e coisas de saúde', 'Materiais e tecidos', 'Verbos',
  ],
  esporte: [
    'Esportes', 'Times de futebol', 'Jogadores de futebol', 'Jogos', 'Videogames',
    'Brincadeiras de criança', 'Atletas', 'Coisas de academia',
  ],
  brasil: [
    'Coisas que existem no Brasil', 'Cidades brasileiras', 'Comidas típicas brasileiras',
    'Cantores brasileiros', 'Praias brasileiras', 'Gírias brasileiras', 'Coisas de festa junina',
    'Coisas de Carnaval', 'Folclore e lendas', 'Bichos do Brasil',
  ],
  criativo: [
    'Desculpas para chegar atrasado', 'Coisas que dão medo', 'Coisas geladas', 'Coisas quentes',
    'Coisas redondas', 'Coisas que voam', 'Coisas que fazem barulho', 'Coisas de criança',
    'Coisas de vó', 'Coisas de casamento', 'Coisas de Natal', 'Motivos para brigar',
    'Coisas que você faria rico', 'Fantasias', 'Coisas que cheiram bem', 'Coisas que cheiram mal',
    'Coisas pequenas', 'Coisas caras', 'Coisas para dizer num elevador', 'Nomes para um cachorro',
  ],
}

/** "Comidas e pratos" → "comidas-e-pratos": id estável entre versões. */
export const slug = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const THEMES: Theme[] = Object.entries(LIBRARY).flatMap(([cat, names]) =>
  names.map((name) => ({ id: slug(name), name, cat: cat as CategoryId })),
)
