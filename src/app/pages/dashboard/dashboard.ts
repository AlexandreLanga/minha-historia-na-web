import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs/operators';
import { WeatherData, WeatherService } from '../../services/weather';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { RouterLink } from '@angular/router';
import { BlogService, Post } from '../../services/blog.service';
import { EDUCATIONS, EXPERIENCES } from '../professional/professional';
import { MOCK_PROJECTS } from '../projects/projects';
import { PROFESSIONAL_EMAIL, RESUME_FILES } from '../../profile';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, TranslateModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css'],
})
export class Dashboard implements OnInit {
  wheather: WeatherData | null = null;
  isWeatherLoading = true;
  weatherError = false;
  readonly projects = MOCK_PROJECTS.slice(0, 3);
  readonly experiences = EXPERIENCES.slice(0, 2);
  readonly educations = EDUCATIONS.slice(0, 2);
  readonly email = PROFESSIONAL_EMAIL;
  posts: Post[] = [];
  postsLoading = true;
  readonly skills = [
    { title: 'DASHBOARD.SKILLS_BACKEND', items: [
      { name: 'C#', icon: 'c-sharp_ejfckg.webp', version: 'v1780012826' },
      { name: 'Java', icon: 'java_z7erkt.webp', version: 'v1780012829' },
      { name: 'Python', icon: 'python_r8apzt.webp', version: 'v1780012824' },
      { name: '.NET', icon: 'dotnet_dgquol.webp', version: 'v1780012827' },
      { name: 'Spring', icon: 'Spring_qa5fzq.png', version: 'v1791318743' },
    ] },
    { title: 'DASHBOARD.SKILLS_FRONTEND', items: [
      { name: 'TypeScript', icon: 'typescript_emr6eh.webp', version: 'v1780012824' },
      { name: 'Angular', icon: 'angular_pywpla.webp', version: 'v1780012825' },
      { name: 'HTML', icon: 'html_uymuz4.webp', version: 'v1780012828' },
      { name: 'CSS', icon: 'css_qxsrtl.webp', version: 'v1780012826' },
    ] },
    { title: 'DASHBOARD.SKILLS_DATABASE', items: [
      { name: 'SQL Server', icon: 'sqlserver_wkosod.webp', version: 'v1780012824' },
      { name: 'SQLite', icon: 'SQLite_yfu4uj.png', version: 'v1791343739' },
      { name: 'PostgreSQL', icon: 'postgresql_uhszpa.webp', version: 'v1780012824' },
      { name: 'Oracle SQL', icon: 'oraclesql_jttdqm.webp', version: 'v1780012823' },
    ] },
    { title: 'DASHBOARD.SKILLS_TOOLS', items: [
      { name: 'Git', icon: 'Git_vjatst.png', version: 'v1791318048' },
      { name: 'Docker', icon: 'Docker_jhoixv.png', version: 'v1791318048' },
      { name: 'SonarQube', icon: 'SonarQube_dmdsvm.png', version: 'v1791318048' },
    ] },
  ];

  constructor(
    private weatherService: WeatherService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef,
    private blogService: BlogService
  ) {}

  get resume() {
    return RESUME_FILES[this.translate.currentLang === 'en' ? 'en' : 'pt'];
  }

  get dateFormat(): string {
    return this.translate.currentLang === 'en' ? 'MM/dd/yyyy' : 'dd/MM/yyyy';
  }

  ngOnInit(): void {
    this.weatherService
      .getWeather()
      .pipe(
        finalize(() => {
          this.isWeatherLoading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (res) => {
          this.wheather = res;
          this.cdr.detectChanges();
        },
        error: () => {
          this.weatherError = true;
          this.cdr.detectChanges();
        },
      });
    this.blogService.getPosts().subscribe(posts => {
      this.posts = [...posts].sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 3);
      this.postsLoading = false;
      this.cdr.markForCheck();
    });
  }
}