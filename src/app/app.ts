import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Sidebar } from './components/sidebar/sidebar';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { DOCUMENT } from '@angular/common';
import { Inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Sidebar, TranslateModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  constructor(
    private translate: TranslateService,
    @Inject(DOCUMENT) document: Document,
    title: Title,
    meta: Meta
  ) {
    this.translate.onLangChange.pipe(takeUntilDestroyed()).subscribe(({ lang }) => {
      document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
      const pageTitle = this.translate.instant('SEO.TITLE');
      const description = this.translate.instant('SEO.DESCRIPTION');
      title.setTitle(pageTitle);
      meta.updateTag({ name: 'description', content: description });
      meta.updateTag({ property: 'og:title', content: pageTitle });
      meta.updateTag({ property: 'og:description', content: description });
    });
    this.translate.setDefaultLang('pt');
    this.translate.use('pt');
  }
}
