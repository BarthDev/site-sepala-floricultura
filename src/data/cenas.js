const img = (n) => `${import.meta.env.BASE_URL}img/${n}.webp`

// linhas: as duas primeiras em caixa-alta, a última em itálico na cor de destaque
export const CENAS = [
  {
    id: 'paixao', nome: 'Paixão', rotulo: 'O impulso',
    linhas: ['Antes que', 'a coragem', 'passe.'],
    texto: 'Há frases que só o vermelho sabe começar.',
    preco: 289,
    flores: 'Rosa de jardim, dália e ranúnculo',
    ocasiao: 'Primeiro encontro, décimo aniversário',
    cartao: 'Fica mais um pouco.',
    fundo: ['#0d4040', '#03171a'], tinta: '#f8ede1', destaque: '#ff7a66',
    petalas: ['#cf1420', '#e8322a', '#a30f1a'], fita: '#d2303a', nuvem: '#135052',
  },
  {
    id: 'perdao', nome: 'Perdão', rotulo: 'O recomeço',
    linhas: ['Desculpa', 'é pouco,', 'eu sei.'],
    texto: 'Quando a voz falha, as peônias chegam primeiro.',
    preco: 259,
    flores: 'Peônia, rosa nude e ervilha-de-cheiro',
    ocasiao: 'Depois da briga, antes do café',
    cartao: 'Você tinha razão.',
    fundo: ['#fbf3ee', '#e6d0ca'], tinta: '#3a2127', destaque: '#ad4657',
    petalas: ['#f2a3b4', '#ecc0ae', '#f6cbd3'], fita: '#bd6b75', nuvem: '#efc9c8',
  },
  {
    id: 'alegria', nome: 'Alegria', rotulo: 'A boa notícia',
    linhas: ['Um dia', 'inteiro', 'de sol.'],
    texto: 'Para comemorar alto, mesmo que seja terça-feira.',
    preco: 219,
    flores: 'Girassol, gérbera, tulipa e craspédia',
    ocasiao: 'Emprego novo, casa nova, bebê novo',
    cartao: 'Eu sabia que ia dar!',
    fundo: ['#e6f1f6', '#aecbda'], tinta: '#16252f', destaque: '#b83d06',
    petalas: ['#ffc21a', '#f4641e', '#ffdc55'], fita: '#e2a315', nuvem: '#ffffff',
  },
  {
    id: 'saudade', nome: 'Saudade', rotulo: 'A distância',
    linhas: ['Saudade', 'também', 'floresce.'],
    texto: 'Um abraço em lilás para quem está longe.',
    preco: 274,
    flores: 'Lírio, anêmona, lisianthus e lavanda',
    ocasiao: 'Outra cidade, outro fuso, outra vida',
    cartao: 'Aqui ainda tem o seu lugar.',
    fundo: ['#37205c', '#100820'], tinta: '#f3eafd', destaque: '#cfa6ff',
    petalas: ['#a562da', '#cfa9f2', '#6d3cc4'], fita: '#8b3fbf', nuvem: '#4b2d7c',
  },
  {
    id: 'promessa', nome: 'Promessa', rotulo: 'O para sempre',
    linhas: ['Sim, todos', 'os dias,', 'sim.'],
    texto: 'Branco, verde e nenhuma dúvida.',
    preco: 312,
    flores: 'Orquídea, lírio, rosa branca e mosquitinho',
    ocasiao: 'Pedidos, votos e bodas',
    cartao: 'Casaria com você de novo.',
    fundo: ['#e4ebdd', '#aebfa5'], tinta: '#1c2a1a', destaque: '#41632f',
    petalas: ['#ffffff', '#faf5e8', '#eef4e4'], fita: '#f1e4cd', nuvem: '#f6f8f0',
  },
  {
    id: 'coragem', nome: 'Coragem', rotulo: 'O empurrão',
    linhas: ['Vai dar', 'certo,', 'respira.'],
    texto: 'Um fôlego azul para a véspera de coisas grandes.',
    preco: 268,
    flores: 'Hortênsia, delfínio, centáurea e rosa',
    ocasiao: 'Prova, estreia, cirurgia, mudança',
    cartao: 'Estou na primeira fila.',
    fundo: ['#17387a', '#050d28'], tinta: '#ebf2ff', destaque: '#93bcff',
    petalas: ['#3f6be4', '#93b8f8', '#f4f8ff'], fita: '#4d77e0', nuvem: '#28509c',
  },
].map((c) => ({ ...c, img: img(c.id), mini: img(c.id + '-mini') }))

export const FINAL = {
  id: 'cartao', nome: 'Cartão',
  fundo: ['#faf5ec', '#e2d5c1'], tinta: '#2a1c19', destaque: '#a8231d',
  petalas: ['#cf1420', '#f2a3b4', '#ffc21a', '#a562da', '#ffffff', '#3f6be4'],
  fita: '#b9262c', nuvem: '#ffffff',
}
export const ATLAS = img('petalas')
export const TOTAL = CENAS.length
export const tema = (i) => CENAS[i] ?? FINAL
export const reais = (v) => `R$ ${v}`
