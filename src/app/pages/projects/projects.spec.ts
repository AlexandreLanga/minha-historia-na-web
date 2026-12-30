import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { MOCK_PROJECTS, Projects } from './projects';

describe('Projects', () => {
  let component: Projects;
  let fixture: ComponentFixture<Projects>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Projects, TranslateModule.forRoot()],
      providers: [
        provideZonelessChangeDetection(),
        { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap({}) } } },
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Projects);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display continuous development status', () => {
    const status = fixture.nativeElement.querySelector('.status-continuous');
    expect(status).toBeTruthy();
    expect(status.querySelector('.fa-arrows-rotate')).toBeTruthy();
  });

});

describe('Project details link', () => {
  it('opens the project specified in the query string', async () => {
    await TestBed.configureTestingModule({
      imports: [Projects, TranslateModule.forRoot()],
      providers: [
        provideZonelessChangeDetection(),
        { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap({ project: '2' }) } } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(Projects);
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedProject?.name).toBe('api-utilidades');
    expect(fixture.nativeElement.querySelector('dialog').open).toBeTrue();
    fixture.nativeElement.querySelector('dialog').close();
  });
});

describe('Project data', () => {
  it('should include the langa-ai-agents project', () => {
    const project = MOCK_PROJECTS.find(item => item.name === 'langa-ai-agents');

    expect(project).toBeTruthy();
    expect(project?.image).toBe(
      'https://res.cloudinary.com/diizw3dqm/image/upload/v1791783512/copilot_image_inecsi.png'
    );
    expect(project?.repoLink).toBe('https://github.com/AlexandreLanga/langa-ai-agents');
    expect(project?.status).toBe('continuous');
  });

  it('should include public repositories not already listed, without requiring images', () => {
    const newProjects = [
      'MiluAPI',
      'TetoAPI',
      'TetoDesktop',
      'ReadIn',
      'TelemetryMachine',
      'CRUD_DB',
      'SistemaDeVendasUno',
    ];

    newProjects.forEach(name => {
      const project = MOCK_PROJECTS.find(item => item.name === name);
      expect(project).toBeTruthy();
      expect(project?.repoLink).toContain(`github.com/AlexandreLanga/${name}`);
      expect(project?.image).toBe('');
    });
  });
});