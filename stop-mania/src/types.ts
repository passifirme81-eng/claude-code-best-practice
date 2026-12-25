/** Tipos compartilhados por todo o jogo. */

export interface AvatarLook {
  color: string
  shape: number
  eyes: number
  mouth: number
  topper: number
}

export interface Player {
  id: string
  name: string
  avatar: AvatarLook
}

export type CategoryId =
  | 'natureza' | 'comida' | 'lugares' | 'gente' | 'telas'
  | 'casa' | 'diaadia' | 'esporte' | 'brasil' | 'criativo' | 'meus'

export interface Theme {
  id: string
  name: string
  cat: CategoryId
  custom?: boolean
}

/** `pending` = o grupo ainda não decidiu. O jogo nunca reprova sozinho. */
export type Verdict = 'pending' | 'valid' | 'invalid' | 'annulled'

export interface Answer {
  text: string
  verdict: Verdict
  /** Votos por id de jogador: true = vale, false = não vale. */
  votes: Record<string, boolean>
  /** O grupo marcou como igual à de outro jogador, mesmo escrita diferente. */
  markedRepeat: boolean
}

export type Phase = 'spinning' | 'playing' | 'review' | 'result'

/** Rodada em andamento. `null` no estado = mesa pronta para o SORTEIO. */
export interface CurrentRound {
  id: string
  number: number
  phase: Phase
  letter: string
  theme: Theme
  starterId: string
  /** Ordem de jogo, começando por quem foi sorteado. */
  order: string[]
  answers: Record<string, Answer>
  drawnAt: number
  /** De quem é a vez: posição em `order`. */
  turn: number
  /** A pessoa da vez já apertou INICIAR? */
  started: boolean
  /** Segundos de cada vez, fixados no sorteio: todos têm o mesmo tempo. 0 = sem tempo. */
  duration: number
  /** Cronômetro correndo: instante em que acaba. */
  endsAt: number | null
  /** Cronômetro pausado: milissegundos restantes. 0 = o tempo desta vez acabou. */
  pausedLeft: number | null
}

export interface RoundEntry {
  playerId: string
  name: string
  avatar: AvatarLook
  text: string
  verdict: Verdict
  repeated: boolean
  points: number
}

/** Foto da rodada no histórico: guarda nomes e avatares da época. */
export interface RoundRecord {
  id: string
  match: number
  number: number
  letter: string
  theme: Theme
  starter: { name: string; avatar: AvatarLook }
  entries: RoundEntry[]
  winners: string[]
  scored: boolean
  at: number
}

export interface Settings {
  sound: boolean
  vibrate: boolean
  timer: number
  hideAnswers: boolean
  pointsUnique: number
  pointsRepeated: number
  pointsInvalid: number
  /** 0 = partida livre, sem limite. */
  roundsPerMatch: number
  letters: string[]
}

export interface GameState {
  version: 1
  players: Player[]
  customThemes: Theme[]
  disabledThemes: string[]
  recentThemes: string[]
  settings: Settings
  match: number
  current: CurrentRound | null
  history: RoundRecord[]
}
