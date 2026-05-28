// Modèles TypeScript pour les données de l'API Football-Data.org
// On évite tout "any" pour garder la sécurité de typage au maximum

export interface Area {
  id: number;
  name: string;
  code: string;
  flag: string | null;
}

export interface Coach {
  id: number | null;
  name: string | null;
  nationality: string | null;
}

export interface Player {
  id: number;
  name: string;
  position: string | null;
  nationality: string | null;
}

export interface Competition {
  id: number;
  name: string;
  code: string;
}

// Modèle principal d'une équipe
export interface Team {
  id: number;
  name: string;
  shortName: string;
  tla: string;
  crest: string;
  address: string | null;
  website: string | null;
  founded: number | null;
  clubColors: string | null;
  venue: string | null;
  area: Area;
  coach: Coach;
  squad: Player[];
  runningCompetitions: Competition[];
  // Note personnelle ajoutée par l'utilisateur dans la wishlist
  personalNote?: string;
}

// Réponse brute de l'endpoint /competitions/PL/teams
export interface TeamsApiResponse {
  count: number;
  competition: Competition;
  season: {
    id: number;
    startDate: string;
    endDate: string;
    currentMatchday: number;
  };
  teams: Team[];
}
