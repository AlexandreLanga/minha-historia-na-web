import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { AboutMe } from './about-me';

describe('AboutMe', () => {
  let component: AboutMe;
  let fixture: ComponentFixture<AboutMe>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AboutMe, TranslateModule.forRoot()],
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(AboutMe);
    component = fixture.componentInstance;
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    const defaultAccount = http.expectOne((req) => req.url === '/api/riot/conta');
    expect(defaultAccount.request.params.get('gameName')).toBe('Azazel');
    expect(defaultAccount.request.params.get('tagLine')).toBe('BRAA');
    expect(defaultAccount.request.params.get('servidor')).toBe('BR1');
    defaultAccount.flush({
      gameName: 'Azazel', tagLine: 'BRAA', servidor: 'BR1', nivel: 1,
      elos: [], maestrias: [], puuid: 'ficticio', profileIconId: null, iconeUrl: null,
    });
    http.expectOne((req) => req.url === '/api/riot/partidas')
      .flush({ partidasAnalisadas: 0, partidas: [], estatisticas: [] });
    http.expectNone((req) => req.url === '/api/riot/desafios' || req.url === '/api/riot/partida-atual');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show a motivation description when its button is activated', () => {
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.card-button');
    button.click();
    expect(component.description).toBe(component.cards[0].desc);
  });

  it('should validate required Riot ID fields', () => {
    component.loadRiotProfile();
    expect(component.gameNameError).toBe('Informe o nome do jogador.');
    expect(component.tagLineError).toBe('Informe a tag sem #.');
  });

  it('limits main profile masteries to 28 but shows all masteries in the dialog', () => {
    component.main.profile = {
      gameName: 'Jogador', tagLine: 'TAG', servidor: 'BR1', nivel: 1,
      elos: [], puuid: 'ficticio', profileIconId: null, iconeUrl: null,
      maestrias: Array.from({ length: 30 }, (_, index) => ({
        championId: index, championLevel: 1, championPoints: 100,
        championPointsSinceLastLevel: 0, championPointsUntilNextLevel: 0,
        lastPlayTime: 0, campeao: `Campeão ${index + 1}`, imagemCampeao: '',
      })),
    };
    component.main.profileState = 'success';
    component.visitor.profile = component.main.profile;
    component.visitor.profileState = 'success';
    fixture.detectChanges();

    const masteries: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.riot-section .riot-mastery');
    expect(masteries.length).toBe(28);
    expect(masteries[0].textContent).toContain('Campeão 1');
    expect(masteries[27].textContent).toContain('Campeão 28');
    const visitorMasteries: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('dialog .riot-mastery');
    expect(visitorMasteries.length).toBe(30);
    expect(visitorMasteries[29].textContent).toContain('Campeão 30');
    expect(component.main.profile.maestrias.length).toBe(30);
  });

  it('consults all sections for the visitor without replacing the main profile', () => {
    const http = TestBed.inject(HttpTestingController);
    component.gameName = 'Jogador';
    component.tagLine = 'TAG';
    component.loadRiotProfile();

    const requests = http.match(() => true);
    expect(requests.map((request) => request.request.url).sort())
      .toEqual(['/api/riot/conta', '/api/riot/desafios', '/api/riot/partida-atual', '/api/riot/partidas']);
    for (const request of requests) {
      if (request.request.url === '/api/riot/conta') {
        request.flush({
          gameName: 'Jogador', tagLine: 'TAG', servidor: 'BR1', nivel: 1,
          elos: [], maestrias: [], puuid: 'ficticio', profileIconId: null, iconeUrl: null,
        });
      } else if (request.request.url === '/api/riot/partidas') {
        request.flush({ partidasAnalisadas: 0, partidas: [], estatisticas: [] });
      } else if (request.request.url === '/api/riot/desafios') {
        request.flush({ totalPoints: null, categoryPoints: null, preferences: null, challenges: [] });
      } else {
        request.flush({ disponivel: false, partida: null });
      }
    }
    expect(component.visitor.profileState).toBe('success');
    expect(component.visitor.matchesState).toBe('empty');
    expect(component.main.profile?.gameName).toBe('Azazel');
    expect(component.visitor.profile?.gameName).toBe('Jogador');
    expect(component.currentGameState).toBe('empty');
    http.verify();
  });

  it('cancels the previous visitor search and keeps the latest results', () => {
    const http = TestBed.inject(HttpTestingController);
    component.gameName = 'Primeiro';
    component.tagLine = 'TAG';
    component.loadRiotProfile();
    const previous = http.match(() => true);
    component.gameName = 'Segundo';
    component.loadRiotProfile();
    expect(previous.every((request) => request.cancelled)).toBeTrue();
    const latest = http.match(() => true);
    expect(latest.length).toBe(4);
    for (const request of latest) {
      expect(request.request.params.get('gameName')).toBe('Segundo');
      if (request.request.url.endsWith('/conta')) {
        request.flush({ gameName: 'Segundo', tagLine: 'TAG', servidor: 'BR1', nivel: 1,
          elos: [], maestrias: [], puuid: 'ficticio', profileIconId: null, iconeUrl: null });
      } else if (request.request.url.endsWith('/partidas')) {
        request.flush({ partidasAnalisadas: 0, partidas: [], estatisticas: [] });
      } else if (request.request.url.endsWith('/desafios')) {
        request.flush({ totalPoints: null, categoryPoints: null, preferences: null, challenges: [] });
      } else {
        request.flush({ disponivel: true, partida: null });
      }
    }
    expect(component.visitor.profile?.gameName).toBe('Segundo');
    expect(component.currentGameState).toBe('error');
    expect(component.main.profile?.gameName).toBe('Azazel');
    http.verify();
  });

  it('shows challenge and spectator details only in the dialog', async () => {
    const http = TestBed.inject(HttpTestingController);
    component.openRiotDialog();
    const dialog: HTMLDialogElement = fixture.nativeElement.querySelector('dialog');
    expect(dialog.open).toBeTrue();
    component.gameName = 'Visitante';
    component.tagLine = 'TAG';
    component.loadRiotProfile();
    http.expectOne((req) => req.url === '/api/riot/conta')
      .flush({ gameName: 'Visitante', tagLine: 'TAG', servidor: 'BR1', nivel: 1,
        elos: [], maestrias: [], puuid: 'ficticio', profileIconId: null, iconeUrl: null });
    http.expectOne((req) => req.url === '/api/riot/partidas')
      .flush({ partidasAnalisadas: 0, partidas: [], estatisticas: [] });
    http.expectOne((req) => req.url === '/api/riot/desafios')
      .flush({ totalPoints: { level: null, current: 20, max: 100, percentile: null },
        categoryPoints: null, preferences: null,
        challenges: [{ challengeId: 101, nome: null, descricao: null, level: null,
          value: 0, percentile: null, achievedTime: null }] });
    http.expectOne((req) => req.url === '/api/riot/partida-atual')
      .flush({ disponivel: true, partida: { gameId: null, gameMode: 'CLASSIC', gameType: null,
        gameStartTime: null, gameLength: 300, gameQueueConfigId: null,
        participants: [{ riotId: 'Visitante#TAG', teamId: 100, championId: 99,
          campeao: 'Lux', imagemCampeao: '' }] } });
    await fixture.whenStable();
    expect(dialog.textContent).toContain('#101');
    expect(dialog.textContent).toContain('Visitante#TAG');
    expect(fixture.nativeElement.querySelector('.riot-section').textContent).not.toContain('Visitante#TAG');
    component.closeRiotDialog();
    expect(dialog.open).toBeFalse();
    http.verify();
  });

  it('cancels visitor requests when the dialog is closed', async () => {
    const http = TestBed.inject(HttpTestingController);
    component.openRiotDialog();
    component.gameName = 'Visitante';
    component.tagLine = 'TAG';
    component.loadRiotProfile();
    const pending = http.match(() => true);
    const dialog: HTMLDialogElement = fixture.nativeElement.querySelector('dialog');
    const closed = new Promise<void>((resolve) => dialog.addEventListener('close', () => resolve(), { once: true }));
    component.closeRiotDialog();
    await closed;
    expect(pending.length).toBe(4);
    expect(pending.every((request) => request.cancelled)).toBeTrue();
    expect(component.visitor.profileState).toBe('idle');
    expect(component.main.profile?.gameName).toBe('Azazel');
    http.verify();
  });

  it('updates account success and match error independently after responses', async () => {
    const http = TestBed.inject(HttpTestingController);
    component.gameName = 'Jogador';
    component.tagLine = 'TAG';
    component.loadRiotProfile();
    fixture.detectChanges();
    http.expectOne((req) => req.url === '/api/riot/desafios')
      .flush({ totalPoints: null, categoryPoints: null, preferences: null, challenges: [] });
    http.expectOne((req) => req.url === '/api/riot/partida-atual')
      .flush({ disponivel: false, partida: null });

    http.expectOne((req) => req.url === '/api/riot/conta').flush({
      gameName: 'Jogador', tagLine: 'TAG', servidor: 'BR1', nivel: 1,
      elos: [], maestrias: [], puuid: 'ficticio', profileIconId: null, iconeUrl: null,
    });
    await fixture.whenStable();
    const cards: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('dialog .riot-card');
    expect(cards[0].textContent).toContain('Jogador#TAG');
    expect(cards[1].querySelector('.riot-state')).not.toBeNull();

    http.expectOne((req) => req.url === '/api/riot/partidas')
      .flush({}, { status: 503, statusText: 'Service Unavailable' });
    await fixture.whenStable();
    expect(cards[1].querySelector('.riot-error')?.textContent)
      .toContain('temporariamente indisponível');
    expect(cards[1].querySelector('.riot-state')).toBeNull();
    http.verify();
  });

  it('updates account error and empty match history after responses', async () => {
    const http = TestBed.inject(HttpTestingController);
    component.gameName = 'Jogador';
    component.tagLine = 'TAG';
    component.loadRiotProfile();
    fixture.detectChanges();
    http.expectOne((req) => req.url === '/api/riot/desafios')
      .flush({ totalPoints: null, categoryPoints: null, preferences: null, challenges: [] });
    http.expectOne((req) => req.url === '/api/riot/partida-atual')
      .flush({ disponivel: false, partida: null });

    http.expectOne((req) => req.url === '/api/riot/conta')
      .flush({}, { status: 404, statusText: 'Not Found' });
    http.expectOne((req) => req.url === '/api/riot/partidas')
      .flush({ partidasAnalisadas: 0, partidas: [], estatisticas: [] });
    await fixture.whenStable();
    const cards: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('dialog .riot-card');
    expect(cards[0].querySelector('.riot-error')?.textContent).toContain('não encontrada');
    expect(cards[1].querySelector('.riot-empty')).not.toBeNull();
    expect(cards[0].querySelector('.riot-state')).toBeNull();
    expect(cards[1].querySelector('.riot-state')).toBeNull();
    http.verify();
  });

  it('renders localized ranks and modes with readable fallbacks', async () => {
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('pt', {
      RIOT_PROFILE: {
        QUEUES: { RANKED_SOLO_5x5: 'Ranqueada Solo/Duo', RANKED_FLEX_SR: 'Ranqueada Flex' },
        TIERS: { PLATINUM: 'Platina', GOLD: 'Ouro' },
        MODES: { CLASSIC: 'Clássico' },
        TIERS_UNKNOWN: 'Elo indisponível',
        LP: 'PDL', WINS_SHORT: 'V', LOSSES_SHORT: 'D',
      },
    });
    translate.setTranslation('en', {
      RIOT_PROFILE: {
        QUEUES: { RANKED_SOLO_5x5: 'Ranked Solo/Duo', RANKED_FLEX_SR: 'Ranked Flex' },
        TIERS: { PLATINUM: 'Platinum', GOLD: 'Gold' },
        MODES: { CLASSIC: 'Classic' },
        TIERS_UNKNOWN: 'Rank unavailable',
        LP: 'LP', WINS_SHORT: 'W', LOSSES_SHORT: 'L',
      },
    });
    translate.use('pt');
    component.main.profile = {
      gameName: 'Jogador', tagLine: 'TAG', servidor: 'BR1', nivel: 1,
      elos: [
        { queueType: 'RANKED_SOLO_5x5', tier: 'PLATINUM', rank: 'I', leaguePoints: 7, wins: 3, losses: 2 },
        { queueType: 'RANKED_FLEX_SR', tier: 'GOLD', rank: 'II', leaguePoints: 1, wins: 2, losses: 1 },
        { queueType: 'NEW_QUEUE', tier: null, rank: null, leaguePoints: 0, wins: 0, losses: 0 },
      ],
      maestrias: [], puuid: 'ficticio', profileIconId: null, iconeUrl: null,
    };
    component.main.matches = {
      partidasAnalisadas: 1,
      partidas: [{
        matchId: 'BR1_1', inicio: null, duracaoSegundos: 1200, modo: 'CLASSIC', fila: null,
        championId: 99, campeao: 'Lux', imagemCampeao: '', abates: 6, mortes: 2, assistencias: 8, vitoria: true,
      }],
      estatisticas: [],
    };
    component.main.profileState = 'success';
    component.main.matchesState = 'success';
    fixture.detectChanges();

    const text: string = fixture.nativeElement.querySelector('.riot-grid').textContent;
    expect(text).toContain('Ranqueada Solo/Duo');
    expect(text).toContain('Ranqueada Flex');
    expect(text).toContain('Platina I');
    expect(text).toContain('Ouro II');
    expect(text).toContain('New queue');
    expect(text).toContain('Elo indisponível');
    expect(text).toContain('Clássico');
    expect(text).not.toContain('RANKED_');

    translate.use('en');
    await fixture.whenStable();
    const englishText: string = fixture.nativeElement.querySelector('.riot-grid').textContent;
    expect(englishText).toContain('Ranked Solo/Duo');
    expect(englishText).toContain('Platinum I');
    expect(englishText).toContain('Classic');
  });
});
