import { create } from 'zustand'

/**
 * Aviso curto que uma tela deixa para a próxima (ex.: "Avaliação enviada" ao voltar
 * para o local). Quem mostra o aviso chama `clear` quando a pessoa sai da tela.
 */
interface FlashState {
  message: string | null
  tone: 'success' | 'warning'
  show: (message: string, tone?: 'success' | 'warning') => void
  clear: () => void
}

export const useFlash = create<FlashState>()((set) => ({
  message: null,
  tone: 'success',
  show: (message, tone = 'success') => set({ message, tone }),
  clear: () => set({ message: null }),
}))
