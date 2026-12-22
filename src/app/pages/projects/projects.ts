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