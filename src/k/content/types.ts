export interface Partida {
  id: string;
  title: string;
  when: string;
  status: string;
  to?: string;
}

export interface EntrarData {
  title: string;
  description: string;
  partidas: Partida[];
  bases: { title: string; intro: string; rules: string[] };
}

export interface InicioData {
  title: string;
  description: string;
  progress: { value: number; label: string };
  unidad: { title: string; description: string };
}

export interface ActividadData {
  title: string;
  description: string;
  items: { to: string; title: string; description: string }[];
}

export interface QuizOption {
  id: string;
  label: string;
  correct: boolean;
  feedback: string;
}

export interface QuizData {
  title: string;
  description: string;
  questions: { id: string; prompt: string; options: QuizOption[] }[];
  resultTitle: string;
  resultDescription: string;
}

export interface TextoData {
  title: string;
  description: string;
  heading: string;
  paragraphs: string[];
  image?: string;
  imageAlt?: string;
  notice?: { title: string; description: string };
  list?: { title: string; items: string[] };
}

export interface RankingRow {
  userId: string;
  userName: string;
  rank: number;
  value: number;
}

export interface RankingData {
  title: string;
  description: string;
  currentUserId: string;
  rows: RankingRow[];
}

export interface PuntosData {
  title: string;
  description: string;
  lines: { id: string; amount: string; reason: string }[];
}

export interface AvisosData {
  title: string;
  description: string;
  items: {
    id: string;
    variant: "default" | "destructive";
    title: string;
    description: string;
  }[];
}
