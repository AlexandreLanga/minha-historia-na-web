import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ChangeDetectorRef, Component, ElementRef, Inject, OnDestroy, OnInit, Pipe, PipeTransform, PLATFORM_ID, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { SafeUrlPipe } from '../../safe-url.pipe';
import {
  MatchHistory,
  Mastery,
  Challenges,
  CurrentGame,
  RiotPlatform,
  RiotProfile,
  RiotQuery,
  RiotService,
} from '../../services/riot';

const RIOT_LABELS: Record<'QUEUES' | 'TIERS' | 'MODES', readonly string[]> = {
  QUEUES: ['RANKED_SOLO_5x5', 'RANKED_FLEX_SR', 'RANKED_FLEX_TT'],
  TIERS: ['IRON', 'BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'EMERALD', 'DIAMOND', 'MASTER', 'GRANDMASTER', 'CHALLENGER'],
  MODES: ['CLASSIC', 'ARAM', 'CHERRY', 'URF', 'ARURF', 'ONEFORALL', 'NEXUSBLITZ', 'TUTORIAL'],
};

type LoadState = 'idle' | 'loading' | 'success' | 'empty' | 'error';

interface RiotResults {
  showAllMasteries: boolean;
  profileState: LoadState;
  matchesState: LoadState;
  profile: RiotProfile | null;
  matches: MatchHistory | null;
  profileError: string;
  matchesError: string;
}

function emptyResults(showAllMasteries = false): RiotResults {
  return {
    showAllMasteries,
    profileState: 'idle', matchesState: 'idle', profile: null, matches: null,
    profileError: '', matchesError: '',
  };
}

@Pipe({ name: 'displayedMasteries', standalone: true })
export class DisplayedMasteriesPipe implements PipeTransform {
  transform(profile: RiotProfile, showAll: boolean): Mastery[] {
    return showAll ? profile.maestrias : profile.maestrias.slice(0, 28);
  }
}

export interface ShowVideo {
  id: number;
  tittle: string;
  place: string;
  year: number;
  plataform: 'youtube' | 'vimeo' | 'local';
  url: string;
  description?: string;
}

@Component({
  selector: 'app-about-me',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule, SafeUrlPipe, DisplayedMasteriesPipe],
  templateUrl: './about-me.html',
  styleUrls: ['./about-me.css', './riot-dialog.css'],
})

export class AboutMe implements OnInit, OnDestroy {
  constructor(
    private translate: TranslateService,
    private riotService: RiotService,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: object,
  ) {}

  @ViewChild('riotDialog') private riotDialog?: ElementRef<HTMLDialogElement>;
  private mainRequests = new Subscription();
  private visitorRequests = new Subscription();
  private visitorRequestId = 0;
  main = emptyResults();
  visitor = emptyResults(true);
  challenges: Challenges | null = null;
  currentGame: CurrentGame | null = null;
  challengesState: LoadState = 'idle';
  currentGameState: LoadState = 'idle';
  challengesError = '';
  currentGameError = '';

  readonly platforms: RiotPlatform[] = [
    'BR1', 'LA1', 'LA2', 'NA1', 'EUN1', 'EUW1', 'TR1', 'RU',
    'JP1', 'KR', 'OC1', 'PH2', 'SG2', 'TH2', 'TW2', 'VN2',
  ];

  gameName = '';
  tagLine = '';
  servidor: RiotPlatform = 'BR1';
  gameNameError = '';
  tagLineError = '';
  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) this.loadDefaultProfile();
  }

  ngOnDestroy(): void {
    this.mainRequests.unsubscribe();
    this.visitorRequests.unsubscribe();
  }

  description: string = 'ABOUT_ME.DEFAULT_DESCRIPTION';

  cards = [
    {
      nome: 'ABOUT_ME.CARACTERS.0.NAME',
      img: 'https://res.cloudinary.com/diizw3dqm/image/upload/v1780012995/oliver-sykes_iihj6z.webp',
      desc: 'ABOUT_ME.CARACTERS.0.DESC'
    },
    {
      nome: 'ABOUT_ME.CARACTERS.1.NAME',
      img: 'https://res.cloudinary.com/diizw3dqm/image/upload/v1780012994/monkey-d-luffy_jda7g3.webp',
      desc: 'ABOUT_ME.CARACTERS.1.DESC'
    },
    {
      nome: 'ABOUT_ME.CARACTERS.2.NAME',
      img: 'https://res.cloudinary.com/diizw3dqm/image/upload/v1780012986/pope-francis_niajjh.webp',
      desc: 'ABOUT_ME.CARACTERS.2.DESC'
    },
    {
      nome: 'ABOUT_ME.CARACTERS.3.NAME',
      img: 'https://res.cloudinary.com/diizw3dqm/image/upload/v1780012988/satoru-gojo_ankuex.webp',
      desc: 'ABOUT_ME.CARACTERS.3.DESC'
    }
  ];

  phrases = [
    {
      title: "ABOUT_ME.PHRASES.0.TITLE",
      img: "https://res.cloudinary.com/diizw3dqm/image/upload/v1780012995/pantheon_mypjim.webp",
      alt: "ABOUT_ME.PHRASES.0.ALT",
      phrase: "ABOUT_ME.PHRASES.0.PHRASE",
      author: "ABOUT_ME.PHRASES.0.AUTHOR"
    },
    {
      title: "ABOUT_ME.PHRASES.1.TITLE",
      img: "https://res.cloudinary.com/diizw3dqm/image/upload/v1780012988/sempiternal_fl6cjt.webp",
      alt: "ABOUT_ME.PHRASES.1.ALT",
      phrase: "ABOUT_ME.PHRASES.1.PHRASE",
      author: "ABOUT_ME.PHRASES.1.AUTHOR"
    },
    {
      title: "ABOUT_ME.PHRASES.2.TITLE",
      img: "https://res.cloudinary.com/diizw3dqm/image/upload/v1780012994/master-yi_dwqhal.webp",
      alt: "ABOUT_ME.PHRASES.2.ALT",
      phrase: "ABOUT_ME.PHRASES.2.PHRASE",
      author: "ABOUT_ME.PHRASES.2.AUTHOR"
    },
    {
      title: "ABOUT_ME.PHRASES.3.TITLE",
      img: "https://res.cloudinary.com/diizw3dqm/image/upload/v1780012991/chester-bennington_ctxppk.webp",
      alt: "ABOUT_ME.PHRASES.3.ALT",
      phrase: "ABOUT_ME.PHRASES.3.PHRASE",
      author: "ABOUT_ME.PHRASES.3.AUTHOR"
    },
    {
      title: "ABOUT_ME.PHRASES.4.TITLE",
      img: "https://res.cloudinary.com/diizw3dqm/image/upload/v1780012988/thats-the-spirit_bowhpa.webp",
      alt: "ABOUT_ME.PHRASES.4.ALT",
      phrase: "ABOUT_ME.PHRASES.4.PHRASE",
      author: "ABOUT_ME.PHRASES.4.AUTHOR"
    }
  ];

  bmthVideos: ShowVideo[] = [
    {
      id: 1,
      tittle: 'We go one more',
      place: 'Allianz Parque - SP',
      year: 2024,
      plataform: 'youtube',
      url: 'https://www.youtube.com/embed/ouad00k969U',
      description: 'I mean, wtf is going on?'
    },
    {
      id: 2,
      tittle: 'THROOOONE',
      place: 'Allianz Parque - SP',
      year: 2024,
      plataform: 'youtube',
      url: 'https://www.youtube.com/embed/fLBD_NvZoLg',
      description: 'A great end, for their biggest show'
    },
    {
      id: 3,
      tittle: 'GETTING INTO SP',
      place: 'São Paulo - SP',
      year: 2024,
      plataform: 'youtube',
      url: 'https://www.youtube.com/embed/pi3B62kq5w0',
      description: 'Airplane landing in São Paulo city'
    },
    {
      id: 4,
      tittle: 'CHOOSING ANTIVIST',
      place: 'São Paulo - SP',
      year: 2024,
      plataform: 'youtube',
      url: 'https://www.youtube.com/embed/rPucOxio7iE',
      description: 'Oliver pulled MCLan and DiFerrero to sing ANTIVIST, they tried'
    },
    {
      id: 5,
      tittle: 'SENTA',
      place: 'Allianz Parque - SP',
      year: 2024,
      plataform: 'youtube',
      url: 'https://www.youtube.com/embed/Yp8w3J4P0_0',
      description: 'We burned a lot in the end, literally'
    },
    {
      id: 6,
      tittle: 'MANTRA',
      place: 'Allianz Parque - SP',
      year: 2024,
      plataform: 'youtube',
      url: 'https://www.youtube.com/embed/TkYCCWZ7zV0',
      description: 'One of my favorites (all are)'
    },
    {
      id: 7,
      tittle: 'TODO MUNDO PULA',
      place: 'Allianz Parque - SP',
      year: 2024,
      plataform: 'youtube',
      url: 'https://www.youtube.com/embed/C3kVAGqqkTU',
      description: 'The vibe of this moment is unforgetable'
    },
    {
      id: 8,
      tittle: 'DARK TRINITY',
      place: 'Allianz Parque - SP',
      year: 2024,
      plataform: 'youtube',
      url: 'https://www.youtube.com/embed/KW3tUZMsnn8',
      description: 'MCLan, DiFerrero and Oliver dicided to sing together'
    },
  ];

  linkinParkVideos: ShowVideo[] = [
    {
      id: 1,
      tittle: 'POPPY',
      place: 'Couto Pereira - PR',
      year: 2025,
      plataform: 'youtube',
      url: 'https://www.youtube.com/embed/GUp_sTv3Qi0',
      description: 'She sings very fucking well!'
    },
    {
      id: 2,
      tittle: 'VAN',
      place: 'Couto Pereira - PR',
      year: 2025,
      plataform: 'youtube',
      url: 'https://www.youtube.com/embed/KBg8j1ltAqg',
      description: 'Id forgot that she is the singer of this music, only remember by BAD OMENS...'
    },
    {
      id: 3,
      tittle: 'new way out',
      place: 'Couto Pereira - PR',
      year: 2025,
      plataform: 'youtube',
      url: 'https://www.youtube.com/embed/CChb0sZ1TYM',
      description: 'I really liked this song, first listened on live!'
    },
    {
      id: 4,
      tittle: 'The Emptiness Machine',
      place: 'Couto Pereira - PR',
      year: 2025,
      plataform: 'youtube',
      url: 'https://www.youtube.com/embed/fEgNi3r8r2Q',
      description: 'Everybody singing together... INSANE!'
    },
    {
      id: 5,
      tittle: 'Up From The Bottom',
      place: 'Couto Pereira - PR',
      year: 2025,
      plataform: 'youtube',
      url: 'https://www.youtube.com/embed/pMkWwFsa97A',
      description: 'The new LP phase is well directed!'
    },
    {
      id: 6,
      tittle: 'Numb',
      place: 'Couto Pereira - PR',
      year: 2025,
      plataform: 'youtube',
      url: 'https://www.youtube.com/embed/80D9wIgKFS8',
      description: 'Were my musical story started... Legendary!'
    },
    {
      id: 7,
      tittle: 'Heavy Is The Crown',
      place: 'Couto Pereira - PR',
      year: 2025,
      plataform: 'youtube',
      url: 'https://www.youtube.com/embed/fHBPn-GYCco',
      description: 'T1 vs BLG, my first tatoo... Only good memories related to this masterpiece!'
    },
    {
      id: 8,
      tittle: 'In The End',
      place: 'Couto Pereira - PR',
      year: 2025,
      plataform: 'youtube',
      url: 'https://www.youtube.com/embed/XAGfFEZivQI',
      description: 'Everyone born since 2000 from now own recognizes this song, in the whole world, independent of what language speaks'
    },
  ];

  openRiotDialog(): void {
    this.riotDialog?.nativeElement.showModal();
  }

  closeRiotDialog(): void {
    this.riotDialog?.nativeElement.close();
  }

  onRiotDialogClosed(): void {
    this.visitorRequests.unsubscribe();
    this.visitorRequestId++;
    this.visitor = emptyResults(true);
    this.challenges = null;
    this.currentGame = null;
    this.challengesState = 'idle';
    this.currentGameState = 'idle';
    this.gameNameError = '';
    this.tagLineError = '';
    this.cdr.markForCheck();
  }

  loadDefaultProfile(): void {
    this.mainRequests.unsubscribe();
    this.mainRequests = new Subscription();
    this.main = emptyResults();
    this.loadBaseResults({ gameName: 'Azazel', tagLine: 'BRAA', servidor: 'BR1' }, this.main, this.mainRequests);
  }

  loadRiotProfile(): void {
    const gameName = this.gameName.trim();
    const tagLine = this.tagLine.trim();
    this.gameNameError = gameName ? (gameName.length <= 100 ? '' : 'Use até 100 caracteres.') : 'Informe o nome do jogador.';
    this.tagLineError = !tagLine || tagLine.includes('#') ? 'Informe a tag sem #.' : (tagLine.length <= 100 ? '' : 'Use até 100 caracteres.');
    if (this.gameNameError || this.tagLineError || !this.platforms.includes(this.servidor)) return;

    this.visitorRequests.unsubscribe();
    this.visitorRequests = new Subscription();
    const requestId = ++this.visitorRequestId;
    const query: RiotQuery = { gameName, tagLine, servidor: this.servidor };
    this.visitor = emptyResults(true);
    this.challenges = null;
    this.currentGame = null;
    this.challengesState = 'loading';
    this.currentGameState = 'loading';
    this.challengesError = '';
    this.currentGameError = '';
    this.loadBaseResults(query, this.visitor, this.visitorRequests);

    this.visitorRequests.add(this.riotService.getDesafios(query).subscribe({
      next: (challenges) => {
        if (requestId !== this.visitorRequestId) return;
        this.challenges = challenges;
        this.challengesState = 'success';
        this.cdr.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        if (requestId !== this.visitorRequestId) return;
        this.challengesState = 'error';
        this.challengesError = this.describeError(error);
        this.cdr.markForCheck();
      },
    }));

    this.visitorRequests.add(this.riotService.getPartidaAtual(query).subscribe({
      next: (game) => {
        if (requestId !== this.visitorRequestId) return;
        this.currentGame = game;
        if (game.disponivel && game.partida) this.currentGameState = 'success';
        else if (!game.disponivel && game.partida === null) this.currentGameState = 'empty';
        else {
          this.currentGameState = 'error';
          this.currentGameError = this.translate.instant('RIOT_PROFILE.INCONSISTENT_GAME');
        }
        this.cdr.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        if (requestId !== this.visitorRequestId) return;
        this.currentGameState = 'error';
        this.currentGameError = this.describeError(error);
        this.cdr.markForCheck();
      },
    }));
  }

  private loadBaseResults(query: RiotQuery, result: RiotResults, requests: Subscription): void {
    result.profileState = 'loading';
    result.matchesState = 'loading';
    requests.add(this.riotService.getConta(query).subscribe({
      next: (profile) => {
        result.profile = profile;
        result.profileState = profile ? 'success' : 'empty';
        this.cdr.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        result.profileState = 'error';
        result.profileError = this.describeError(error);
        this.cdr.markForCheck();
      },
    }));

    requests.add(this.riotService.getPartidas(query).subscribe({
      next: (matches) => {
        result.matches = matches;
        result.matchesState = matches.partidasAnalisadas === 0 ? 'empty' : 'success';
        this.cdr.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        result.matchesState = 'error';
        result.matchesError = this.describeError(error);
        this.cdr.markForCheck();
      },
    }));
  }

  private describeError(error: HttpErrorResponse): string {
    if (error.status === 400) return 'Verifique o nome do jogador, a tag e o servidor.';
    if (error.status === 401) return 'O acesso à API não está configurado corretamente.';
    if (error.status === 404) return 'Conta Riot não encontrada no servidor informado.';
    if (error.status === 429) return 'Limite de consultas excedido. Aguarde antes de tentar novamente.';
    if (error.status === 503) return 'O serviço Riot/Data Dragon está temporariamente indisponível.';
    if (error.status === 0) return 'Não foi possível conectar ao serviço. Verifique a rede ou o proxy.';
    if (error.status >= 500) return 'Erro interno do serviço. Tente novamente em instantes.';
    return 'Não foi possível concluir esta consulta.';
  }

  riotLabel(group: keyof typeof RIOT_LABELS, value: string | null): string {
    if (!value) return this.translate.instant(`RIOT_PROFILE.${group}_UNKNOWN`);
    if (RIOT_LABELS[group].includes(value)) {
      return this.translate.instant(`RIOT_PROFILE.${group}.${value}`);
    }
    const label = value.replace(/_/g, ' ').toLowerCase();
    return label.charAt(0).toUpperCase() + label.slice(1);
  }

  formatUnixTimestamp(timestamp: number | null | undefined): string {
    if (!timestamp) return 'Data indisponível';
    return new Date(timestamp).toLocaleString();
  }

  formatDuration(seconds: number | null): string {
    if (seconds === null || !Number.isFinite(seconds) || seconds < 0) return 'Duração indisponível';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }

  hideBrokenImage(event: Event): void {
    const image = event.target as HTMLImageElement;
    image.style.display = 'none';
  }

  showDescription(desc: string) {
    this.description = desc;
  }
}