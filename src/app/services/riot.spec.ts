import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { RiotService } from './riot';

describe('RiotService', () => {
  let service: RiotService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(RiotService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('codifica os parâmetros dos endpoints de conta e partidas', () => {
    service.getConta({ gameName: 'Jogador Á', tagLine: 'TAG#1', servidor: 'BR1' })
      .subscribe();
    let request = http.expectOne((req) =>
      req.url === '/api/riot/conta' &&
      req.params.get('gameName') === 'Jogador Á' &&
      req.params.get('tagLine') === 'TAG#1' &&
      req.params.get('servidor') === 'BR1'
    );
    expect(request.request.method).toBe('GET');
    expect(request.request.headers.has('X-API-KEY')).toBeFalse();
    request.flush({
      gameName: 'Jogador', tagLine: 'TAG', servidor: 'BR1', nivel: 123,
      elos: [], maestrias: [], puuid: 'ficticio', profileIconId: null, iconeUrl: null,
    });

    service.getPartidas({ gameName: 'Jogador', tagLine: 'TAG' }).subscribe();
    request = http.expectOne((req) => req.url === '/api/riot/partidas');
    expect(request.request.params.get('servidor')).toBeNull();
    request.flush({ partidasAnalisadas: 0, partidas: [], estatisticas: [] });

  });

  it('consulta desafios e partida atual pelo proxy com os mesmos parâmetros', () => {
    const query = { gameName: 'Jogador Á', tagLine: 'TAG', servidor: 'BR1' as const };
    service.getDesafios(query).subscribe();
    service.getPartidaAtual(query).subscribe();
    for (const endpoint of ['desafios', 'partida-atual']) {
      const request = http.expectOne((req) => req.url === `/api/riot/${endpoint}`);
      expect(request.request.params.get('gameName')).toBe('Jogador Á');
      expect(request.request.params.get('tagLine')).toBe('TAG');
      expect(request.request.params.get('servidor')).toBe('BR1');
      expect(request.request.headers.has('X-API-KEY')).toBeFalse();
      request.flush(endpoint === 'desafios'
        ? { totalPoints: null, categoryPoints: null, preferences: null, challenges: [] }
        : { disponivel: false, partida: null });
    }
  });
});
