import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export type RiotPlatform =
  | 'BR1' | 'LA1' | 'LA2' | 'NA1'
  | 'EUN1' | 'EUW1' | 'TR1' | 'RU'
  | 'JP1' | 'KR' | 'OC1' | 'PH2'
  | 'SG2' | 'TH2' | 'TW2' | 'VN2';

export interface RiotQuery {
  gameName: string;
  tagLine: string;
  servidor?: RiotPlatform;
}

export interface LeagueEntry {
  queueType: string | null;
  tier: string | null;
  rank: string | null;
  leaguePoints: number;
  wins: number;
  losses: number;
}

export interface Mastery {
  championId: number;
  championLevel: number;
  championPoints: number;
  championPointsSinceLastLevel: number;
  championPointsUntilNextLevel: number;
  lastPlayTime: number;
  campeao: string;
  imagemCampeao: string;
}

export interface RiotProfile {
  gameName: string;
  tagLine: string;
  servidor: RiotPlatform;
  nivel: number;
  elos: LeagueEntry[];
  maestrias: Mastery[];
  puuid: string;
  profileIconId: number | null;
  iconeUrl: string | null;
}

export interface RecentMatch {
  matchId: string;
  inicio: number | null;
  duracaoSegundos: number | null;
  modo: string | null;
  fila: number | null;
  championId: number;
  campeao: string;
  imagemCampeao: string;
  abates: number;
  mortes: number;
  assistencias: number;
  vitoria: boolean;
}

export interface ChampionStats {
  championId: number;
  campeao: string;
  imagemCampeao: string;
  partidas: number;
  vitorias: number;
  derrotas: number;
  taxaVitoriaPercentual: number;
  mediaAbates: number;
  mediaMortes: number;
  mediaAssistencias: number;
}

export interface MatchHistory {
  partidasAnalisadas: number;
  partidas: RecentMatch[];
  estatisticas: ChampionStats[];
}

export interface ChallengePoints {
  level: string | null;
  current: number | null;
  max: number | null;
  percentile: number | null;
}

export interface ChallengePreferences {
  title: string | null;
  bannerAccent: string | null;
  challengeIds: number[] | null;
}

export interface ChallengeDetail {
  challengeId: number;
  nome: string | null;
  descricao: string | null;
  level: string | null;
  value: number | null;
  percentile: number | null;
  achievedTime: number | null;
}

export interface Challenges {
  totalPoints: ChallengePoints | null;
  categoryPoints: Record<string, ChallengePoints> | null;
  preferences: ChallengePreferences | null;
  challenges: ChallengeDetail[];
}

export interface CurrentParticipant {
  riotId: string | null;
  teamId: number | null;
  championId: number;
  campeao: string;
  imagemCampeao: string;
}

export interface CurrentGameDetails {
  gameId: number | null;
  gameMode: string | null;
  gameType: string | null;
  gameStartTime: number | null;
  gameLength: number | null;
  gameQueueConfigId: number | null;
  participants: CurrentParticipant[];
}

export interface CurrentGame {
  disponivel: boolean;
  partida: CurrentGameDetails | null;
}

@Injectable({
  providedIn: 'root',
})
export class RiotService {
  private readonly baseUrl = '/api/riot';

  constructor(private http: HttpClient) {}

  private params(query: RiotQuery): HttpParams {
    let params = new HttpParams()
      .set('gameName', query.gameName.trim())
      .set('tagLine', query.tagLine.trim());
    if (query.servidor) {
      params = params.set('servidor', query.servidor);
    }
    return params;
  }

  getConta(query: RiotQuery): Observable<RiotProfile> {
    return this.http.get<RiotProfile>(`${this.baseUrl}/conta`, { params: this.params(query) });
  }

  getPartidas(query: RiotQuery): Observable<MatchHistory> {
    return this.http.get<MatchHistory>(`${this.baseUrl}/partidas`, { params: this.params(query) });
  }

  getDesafios(query: RiotQuery): Observable<Challenges> {
    return this.http.get<Challenges>(`${this.baseUrl}/desafios`, { params: this.params(query) });
  }

  getPartidaAtual(query: RiotQuery): Observable<CurrentGame> {
    return this.http.get<CurrentGame>(`${this.baseUrl}/partida-atual`, { params: this.params(query) });
  }
}
