import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, ElementRef, Inject, PLATFORM_ID, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

export type ProjectStatus = 'completed' | 'inProgress' | 'continuous' | 'future';

export interface Project {
  id: number;
  name: string;
  image: string;
  imageAlt: string;
  description: string;
  details: string;
  status: ProjectStatus;
  favorite: boolean;
  technologies: string[];
  collaborators: string[];
  impact: string;
  demoLink: string | null;
  serviceLink: string | null;
  repoLink: string | null;
  downloadLink: string | null;
}

export const MOCK_PROJECTS: Project[] = [
  {
    id: 1,
    name: 'Booker',
    image: 'https://res.cloudinary.com/diizw3dqm/image/upload/v1791510145/booker_pk66ih.png',
    imageAlt: 'PROJECTS_PAGE.PROJECTS.BOOKER.IMAGE_ALT',
    description: 'PROJECTS_PAGE.PROJECTS.BOOKER.DESCRIPTION',
    details: 'PROJECTS_PAGE.PROJECTS.BOOKER.DETAILS',
    status: 'completed',
    favorite: false,
    technologies: ['Python', 'SQLite'],
    collaborators: [],
    impact: 'PROJECTS_PAGE.PROJECTS.BOOKER.IMPACT',
    demoLink: 'https://www.youtube.com/watch?v=H6F6T3UzRi0',
    serviceLink: null,
    repoLink: 'https://github.com/AlexandreLanga/booker',
    downloadLink: 'https://drive.google.com/file/d/1j36Hm7uLQqp7ZlGCHbL2Mt3I5TCUE1AZ/view?usp=sharing',
  },
  {
    id: 2,
    name: 'api-utilidades',
    image: 'https://res.cloudinary.com/diizw3dqm/image/upload/v1791509561/api_utilidades_giqogo.png',
    imageAlt: 'PROJECTS_PAGE.PROJECTS.API_UTILIDADES.IMAGE_ALT',
    description: 'PROJECTS_PAGE.PROJECTS.API_UTILIDADES.DESCRIPTION',
    details: 'PROJECTS_PAGE.PROJECTS.API_UTILIDADES.DETAILS',
    status: 'inProgress',
    favorite: false,
    technologies: ['Java 21', 'Spring Boot', 'ViaCEP', 'OpenWeatherMap', 'OpenAPI', 'Docker'],
    collaborators: [],
    impact: 'PROJECTS_PAGE.PROJECTS.API_UTILIDADES.IMPACT',
    demoLink: null,
    serviceLink: 'https://api-utilidades.onrender.com/',
    repoLink: 'https://github.com/AlexandreLanga/api-utilidades',
    downloadLink: null,
  },
  {
    id: 3,
    name: 'langa-ai-agents',
    image: 'https://res.cloudinary.com/diizw3dqm/image/upload/v1791783512/copilot_image_inecsi.png',
    imageAlt: 'PROJECTS_PAGE.PROJECTS.LANGA_AI_AGENTS.IMAGE_ALT',
    description: 'PROJECTS_PAGE.PROJECTS.LANGA_AI_AGENTS.DESCRIPTION',
    details: 'PROJECTS_PAGE.PROJECTS.LANGA_AI_AGENTS.DETAILS',
    status: 'continuous',
    favorite: false,
    technologies: ['GitHub Copilot', 'Markdown', 'Python', 'Java / Spring Boot', '.NET', 'Angular / TypeScript'],
    collaborators: [],
    impact: 'PROJECTS_PAGE.PROJECTS.LANGA_AI_AGENTS.IMPACT',
    demoLink: null,
    serviceLink: null,
    repoLink: 'https://github.com/AlexandreLanga/langa-ai-agents',
    downloadLink: null,
  },
  {
    id: 4,
    name: 'MiluAPI',
    image: '',
    imageAlt: '',
    description: 'PROJECTS_PAGE.PROJECTS.MILU_API.DESCRIPTION',
    details: 'PROJECTS_PAGE.PROJECTS.MILU_API.DETAILS',
    status: 'continuous',
    favorite: false,
    technologies: ['Python', 'FastAPI', 'Gemini', 'RAG', 'WebSocket'],
    collaborators: [],
    impact: 'PROJECTS_PAGE.PROJECTS.MILU_API.IMPACT',
    demoLink: null,
    serviceLink: 'https://miluapi.onrender.com/docs',
    repoLink: 'https://github.com/AlexandreLanga/MiluAPI',
    downloadLink: null,
  },
  {
    id: 5,
    name: 'TetoAPI',
    image: '',
    imageAlt: '',
    description: 'PROJECTS_PAGE.PROJECTS.TETO_API.DESCRIPTION',
    details: 'PROJECTS_PAGE.PROJECTS.TETO_API.DETAILS',
    status: 'completed',
    favorite: false,
    technologies: ['Python', 'FastAPI', 'OpenAI', 'Google Gemini', 'PDF'],
    collaborators: [],
    impact: 'PROJECTS_PAGE.PROJECTS.TETO_API.IMPACT',
    demoLink: null,
    serviceLink: null,
    repoLink: 'https://github.com/AlexandreLanga/TetoAPI',
    downloadLink: null,
  },
  {
    id: 6,
    name: 'TetoDesktop',
    image: '',
    imageAlt: '',
    description: 'PROJECTS_PAGE.PROJECTS.TETO_DESKTOP.DESCRIPTION',
    details: 'PROJECTS_PAGE.PROJECTS.TETO_DESKTOP.DETAILS',
    status: 'completed',
    favorite: false,
    technologies: ['Python', 'TetoAPI', 'PDF'],
    collaborators: [],
    impact: 'PROJECTS_PAGE.PROJECTS.TETO_DESKTOP.IMPACT',
    demoLink: null,
    serviceLink: null,
    repoLink: 'https://github.com/AlexandreLanga/TetoDesktop',
    downloadLink: null,
  },
  {
    id: 7,
    name: 'ReadIn',
    image: '',
    imageAlt: '',
    description: 'PROJECTS_PAGE.PROJECTS.READ_IN.DESCRIPTION',
    details: 'PROJECTS_PAGE.PROJECTS.READ_IN.DETAILS',
    status: 'completed',
    favorite: false,
    technologies: ['C#', '.NET'],
    collaborators: [],
    impact: 'PROJECTS_PAGE.PROJECTS.READ_IN.IMPACT',
    demoLink: null,
    serviceLink: null,
    repoLink: 'https://github.com/AlexandreLanga/ReadIn',
    downloadLink: null,
  },
  {
    id: 8,
    name: 'TelemetryMachine',
    image: '',
    imageAlt: '',
    description: 'PROJECTS_PAGE.PROJECTS.TELEMETRY_MACHINE.DESCRIPTION',
    details: 'PROJECTS_PAGE.PROJECTS.TELEMETRY_MACHINE.DETAILS',
    status: 'completed',
    favorite: false,
    technologies: ['Angular', 'TypeScript', 'ASP.NET Core', 'C#', 'Entity Framework Core', 'Leaflet'],
    collaborators: [],
    impact: 'PROJECTS_PAGE.PROJECTS.TELEMETRY_MACHINE.IMPACT',
    demoLink: null,
    serviceLink: null,
    repoLink: 'https://github.com/AlexandreLanga/TelemetryMachine',
    downloadLink: null,
  },
  {
    id: 9,
    name: 'CRUD_DB',
    image: '',
    imageAlt: '',
    description: 'PROJECTS_PAGE.PROJECTS.CRUD_DB.DESCRIPTION',
    details: 'PROJECTS_PAGE.PROJECTS.CRUD_DB.DETAILS',
    status: 'completed',
    favorite: false,
    technologies: ['C#', 'SQL Server', 'ADO.NET', 'SQL'],
    collaborators: [],
    impact: 'PROJECTS_PAGE.PROJECTS.CRUD_DB.IMPACT',
    demoLink: null,
    serviceLink: null,
    repoLink: 'https://github.com/AlexandreLanga/CRUD_DB',
    downloadLink: null,
  },
  {
    id: 10,
    name: 'SistemaDeVendasUno',
    image: '',
    imageAlt: '',
    description: 'PROJECTS_PAGE.PROJECTS.SISTEMA_DE_VENDAS_UNO.DESCRIPTION',
    details: 'PROJECTS_PAGE.PROJECTS.SISTEMA_DE_VENDAS_UNO.DETAILS',
    status: 'completed',
    favorite: false,
    technologies: ['C#', '.NET', 'Console'],
    collaborators: [],
    impact: 'PROJECTS_PAGE.PROJECTS.SISTEMA_DE_VENDAS_UNO.IMPACT',
    demoLink: null,
    serviceLink: null,
    repoLink: 'https://github.com/AlexandreLanga/SistemaDeVendasUno',
    downloadLink: null,
  },
];

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './projects.html',
  styleUrl: './projects.css',
})
export class Projects implements AfterViewInit {
  @ViewChild('projectDialog') projectDialog?: ElementRef<HTMLDialogElement>;
  readonly projects = MOCK_PROJECTS;
  selectedProject: Project | null = null;

  constructor(route: ActivatedRoute, @Inject(PLATFORM_ID) private platformId: object) {
    this.selectedProject = this.projects.find(item => String(item.id) === route.snapshot.queryParamMap.get('project')) ?? null;
  }

  ngAfterViewInit(): void {
    if (this.selectedProject && this.projectDialog && isPlatformBrowser(this.platformId)) {
      this.projectDialog.nativeElement.showModal();
    }
  }

  openDetails(project: Project, dialog: HTMLDialogElement): void {
    this.selectedProject = project;
    dialog.showModal();
  }

  closeOnBackdrop(event: MouseEvent, dialog: HTMLDialogElement): void {
    if (event.target === dialog) {
      dialog.close();
    }
  }
}