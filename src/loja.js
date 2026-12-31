import { create } from 'zustand'

export const useLoja = create((set) => ({
  fase: 'carregando',   // carregando → montando → mergulho → pronto
  cena: 0,              // 0..5 buquês, 6 cartão
  saindo: false,
  ocupado: true,
  escolhido: 0,         // buquê do cartão
  painel: null,         // 'buques' | 'entrega'
  set,
}))
