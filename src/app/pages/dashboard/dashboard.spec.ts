import { importProvidersFrom } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { of, Subject } from 'rxjs';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { provideRouter } from '@angular/router';
import { WeatherData, WeatherService } from '../../services/weather';
import { BlogService } from '../../services/blog.service';

import { Dashboard } from './dashboard';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;
  let weatherResponse: Subject<WeatherData>;

  beforeEach(async () => {
    weatherResponse = new Subject<WeatherData>();

    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        importProvidersFrom(TranslateModule.forRoot()),
        provideZonelessChangeDetection(),
        provideRouter([]),
        {
          provide: WeatherService,
          useValue: { getWeather: () => weatherResponse.asObservable() },
        },
        {
          provide: BlogService,
          useValue: { getPosts: () => of([
            { slug: 'old', title: 'Old', summary: 'Old', date: new Date(2023, 0, 1), tags: [], markdownPath: '' },
            { slug: 'new', title: 'New', summary: 'New', date: new Date(2026, 0, 1), tags: [], markdownPath: '' },
            { slug: 'middle', title: 'Middle', summary: 'Middle', date: new Date(2025, 0, 1), tags: [], markdownPath: '' },
            { slug: 'older', title: 'Older', summary: 'Older', date: new Date(2022, 0, 1), tags: [], markdownPath: '' },
          ]) },
        },
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('links to projects and the localized resume', () => {
    const links: NodeListOf<HTMLAnchorElement> = fixture.nativeElement.querySelectorAll('.intro-action');
    expect(links[0].getAttribute('href')).toBe('/projects');
    expect(links[1].getAttribute('href')).toBe('assets/documents/Alexandre_Langa_CV_PT_BR.pdf');
    TestBed.inject(TranslateService).use('en');
    fixture.detectChanges();
    expect(links[1].getAttribute('href')).toBe('assets/documents/Alexandre_Langa_CV_EN_US.pdf');
  });

  it('updates the professional title when the language changes', () => {
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('pt', { DASHBOARD: { PROFILE_TITLE: 'Desenvolvedor de Software' } });
    translate.setTranslation('en', { DASHBOARD: { PROFILE_TITLE: 'Software Developer' } });
    translate.use('pt');
    fixture.detectChanges();
    const headline: HTMLElement = fixture.nativeElement.querySelector('.profile h2');
    expect(headline.textContent).toContain('Desenvolvedor de Software');

    translate.use('en');
    fixture.detectChanges();
    expect(headline.textContent).toContain('Software Developer');
  });

  it('shows only the three most recent posts', () => {
    expect(component.posts.map(post => post.slug)).toEqual(['new', 'middle', 'old']);
  });

  it('links featured projects to their own details', () => {
    const links: NodeListOf<HTMLAnchorElement> = fixture.nativeElement.querySelectorAll('.project .item-links a:first-child');
    expect(Array.from(links, link => link.getAttribute('href'))).toEqual([
      '/projects?project=1', '/projects?project=2', '/projects?project=3',
    ]);
  });

  it('shows a loading state until the weather data is loaded', () => {
    expect(
      fixture.nativeElement.querySelector('.weather-loading')
    ).not.toBeNull();

    weatherResponse.next({
      temperature: 18,
      city: 'Chapecó',
      country: 'BR',
      timezone: -10800,
      localTime: '12:00:00',
    });
    weatherResponse.complete();
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('.weather-loading')
    ).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Chapecó');
  });

  it('shows weather failure without hiding the profile', () => {
    weatherResponse.error(new Error('offline'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.weather-card [role="status"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.profile')).toBeTruthy();
  });
});
