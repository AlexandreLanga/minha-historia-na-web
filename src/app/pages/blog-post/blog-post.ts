import { ChangeDetectorRef, Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { BlogService, Post } from '../../services/blog.service';
import { Subject } from 'rxjs';
import { takeUntil, switchMap } from 'rxjs/operators';
import { PROFESSIONAL_EMAIL } from '../../profile';

@Component({
  selector: 'app-blog-post',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './blog-post.html',
  styleUrls: ['./blog-post.css'],
})
export class BlogPost implements OnInit, OnDestroy {
  post: Post | null = null;
  content = '';
  safeContent: SafeHtml = '';
  isLoading = false;
  showEmailOptions = false;

  private readonly feedbackEmail = PROFESSIONAL_EMAIL;
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
    private sanitizer: DomSanitizer,
    private blogService: BlogService,
    private translate: TranslateService
  ) {}

  ngOnInit() {
    const slug = this.route.snapshot.paramMap.get('slug');
    if (slug) {
      this.blogService.getPostBySlug(slug)
        .pipe(
          switchMap(post => {
            if (post) {
              this.post = post;
              return this.translate.getTranslation('pt');
            }
            throw new Error('Post not found');
          }),
          takeUntil(this.destroy$)
        )
        .subscribe({
          next: (translations) => {
            if (this.post) {
              this.post.title = this.translate.getParsedResult(translations, this.post.title);
              this.post.summary = this.translate.getParsedResult(translations, this.post.summary);
              this.loadContent();
            }
          },
          error: (err) => {
            console.error('Error loading post:', err);
          }
        });
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get isEnglish(): boolean {
    return this.translate.currentLang === 'en';
  }

  private loadContent() {
    if (!this.post) return;
    this.isLoading = true;
    this.http.get(this.post.markdownPath, { responseType: 'text' })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
      next: (content) => {
        this.content = content;
        this.safeContent = this.renderMarkdown(content);
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Error loading post content:', err);
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  goBack() {
    this.router.navigate(['/blog']);
  }

  openFeedbackOptions() {
    this.showEmailOptions = !this.showEmailOptions;
  }

  sendFeedback(service: 'gmail' | 'outlook') {
    const title = this.post?.title ?? 'sobre o post';
    const feedbackSubject = `Feedback - ${title}`;
    const bodyPlain = 
      `Olá Alexandre Langa,
      \n\nGostaria de deixar minha opinião sobre o post "${title}".
      \nNota: (deixe aqui sua nota de 1 a 5, sendo 1 a pior e 5 a melhor)
      \nAqui está meu feedback:\n\n\n`;

    const email = this.feedbackEmail;
    const encodedSubject = encodeURIComponent(feedbackSubject);
    const encodedBody = encodeURIComponent(bodyPlain);

    const gmailWeb = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodedSubject}&body=${encodedBody}`;
    const outlookWeb = `https://outlook.office.com/mail/deeplink/compose?path=/mail/action/compose&to=${encodeURIComponent(email)}&subject=${encodedSubject}&body=${encodedBody}`;
    const mailto = `mailto:${email}?subject=${encodedSubject}&body=${encodedBody}`;

    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || '');

    const openWithFallback = (appUrl: string, webUrl: string) => {
      try {
        window.location.href = appUrl;
      } catch (e) {
      }
      setTimeout(() => {
        window.location.href = webUrl;
      }, 800);
    };

    if (isMobile) {
      if (service === 'gmail') {
        const gmailApp = `googlegmail://co?to=${encodeURIComponent(email)}&subject=${encodedSubject}&body=${encodedBody}`;
        openWithFallback(gmailApp, gmailWeb);
      } else {
        const outlookApp = `ms-outlook://compose?to=${encodeURIComponent(email)}&subject=${encodedSubject}&body=${encodedBody}`;
        openWithFallback(outlookApp, outlookWeb);
      }
    } else {
      if (service === 'gmail') {
        window.open(gmailWeb, '_blank');
      } else {
        window.open(outlookWeb, '_blank');
      }
      setTimeout(() => {}, 0);
    }
  }

  private renderMarkdown(value: string): SafeHtml {
    if (!value) {
      return '' as SafeHtml;
    }

    const normalized = value.replace(/\r\n?/g, '\n').trim();
    if (!normalized) {
      return '' as SafeHtml;
    }

    const withBreaks = normalized.replace(/(<br\s*\/?>)/gi, '§§BR§§');
    const escaped = this.escapeHtml(withBreaks);
    const content = escaped
      .replace(/```([\s\S]*?)```/g, (_match, code) => `<pre><code>${code.trim()}</code></pre>`)
      .split(/\n\n+/)
      .map((block) => this.parseBlock(block))
      .join('\n\n');

    return this.sanitizer.bypassSecurityTrustHtml(content);
  }

  private parseBlock(block: string): string {
    const trimmed = block.trim();

    if (!trimmed) {
      return '';
    }

    if (/^<pre><code>/.test(trimmed)) {
      return trimmed;
    }

    if (/^\[audio\]/i.test(trimmed)) {
      return this.parseAudio(block);
    }

    if (/^\[video\]/i.test(trimmed)) {
      return this.parseVideo(block);
    }

    if (/^#{1,6}\s+/.test(trimmed)) {
      const match = trimmed.match(/^(#{1,6})\s+(.*)$/);
      if (!match) return `<p>${this.parseInline(trimmed)}</p>`;
      const level = Math.min(match[1].length, 6);
      return `<h${level}>${this.parseInline(match[2].trim())}</h${level}>`;
    }

    if (/^(\*|-|_)\s*\1\s*\1\s*$/.test(trimmed)) {
      return '<hr>';
    }

    if (/^\s*(?:>|&gt;)/m.test(block)) {
      return this.parseBlockquote(block);
    }

    if (/^(\d+\.\s+|[-*+]\s+)/.test(trimmed)) {
      return this.parseList(block);
    }

    const lines = trimmed.split('\n');
    if (lines.length === 1) {
      return `<p>${this.parseInline(trimmed)}</p>`;
    }

    const processedLines = lines.map((line) => {
      const trimmedLine = line.trim();
      if (!trimmedLine) {
        return '<br>';
      }
      return this.parseInline(trimmedLine);
    });

    return `<p>${processedLines.join('<br>')}</p>`;
  }

  private parseBlockquote(block: string): string {
    const lines = block.split('\n').map((line) => line.replace(/^\s*(?:>|&gt;)\s?/, ''));
    const content = lines.join('\n').trim();
    if (!content) {
      return '<blockquote></blockquote>';
    }

    const rawParagraphs = content.split(/\n\n+/).map((para) => para.trim()).filter(Boolean);
    let authorLine = '';
    if (rawParagraphs.length) {
      const lastRaw = rawParagraphs[rawParagraphs.length - 1];
      const authorMatch = lastRaw.match(/^[\s\-–—]+(.+)$/);
      if (authorMatch) {
        authorLine = authorMatch[1].trim();
        rawParagraphs.pop();
      }
    }

    const paragraphs = rawParagraphs.map((para) => {
      const paraLines = para.split('\n');
      if (paraLines.length === 1) {
        return `<p>${this.parseInline(para)}</p>`;
      }
      const processedLines = paraLines.map((line) => {
        const trimmedLine = line.trim();
        if (!trimmedLine) {
          return '<br>';
        }
        return this.parseInline(trimmedLine);
      });
      return `<p>${processedLines.join('<br>')}</p>`;
    });

    if (authorLine) {
      paragraphs.push(`<footer class="quote-cite">${this.parseInline(authorLine)}</footer>`);
    }

    return `<blockquote>${paragraphs.join('')}</blockquote>`;
  }

  private parseList(block: string): string {
    const lines = block.split('\n');
    const ordered = /^\d+\.\s+/.test(lines[0].trim());
    const tag = ordered ? 'ol' : 'ul';
    const items: string[] = [];
    let currentItem = '';
    let inItem = false;

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) {
        if (inItem) {
          currentItem += '<br>';
        }
        continue;
      }
      const isListItem = ordered ? /^\d+\.\s+/.test(trimmed) : /^[-*+]\s+/.test(trimmed);
      if (isListItem) {
        if (inItem) {
          items.push(`<li>${this.parseInline(currentItem.trim())}</li>`);
        }
        currentItem = trimmed.replace(/^(\d+\.\s+|[-*+]\s+)/, '').trim();
        inItem = true;
      } else if (inItem) {
        currentItem += ' ' + trimmed;
      }
    }

    if (inItem) {
      items.push(`<li>${this.parseInline(currentItem.trim())}</li>`);
    }

    return `<${tag}>${items.join('')}</${tag}>`;
  }

  private parseInline(text: string): string {
    let result = text;
    result = result.replace(/§§BR§§/g, '<br>');
    result = result.replace(/<br\s*\/?\>/gi, '<br>');
    result = result.replace(/!\[(.*?)\]\((.*?)\)/g, '<img src="$2" alt="$1">');
    result = result.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    result = result.replace(/\*\*\*(.*?)\*\*\*/g, '<strong><em>$1</em></strong>');
    result = result.replace(/___(.*?)___/g, '<strong><em>$1</em></strong>');
    result = result.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    result = result.replace(/__(.*?)__/g, '<strong>$1</strong>');
    result = result.replace(/\*(.*?)\*/g, '<em>$1</em>');
    result = result.replace(/_(.*?)_/g, '<em>$1</em>');
    result = result.replace(/`([^`]+)`/g, '<code>$1</code>');
    return result;
  }

  private parseAudio(block: string): string {
    const lines = block.split('\n');
    const audioSources: { src: string; type: string }[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (/^\[\/audio\]/i.test(line)) {
        break;
      }
      if (line && !line.startsWith('[audio')) {
        // Parse format: src="file.mp3" type="audio/mpeg" or file.mp3|audio/mpeg
        const pipeMatch = line.match(/^(.+?)\|(.+?)$/);
        if (pipeMatch) {
          audioSources.push({
            src: pipeMatch[1].trim(),
            type: pipeMatch[2].trim()
          });
        } else {
          // Try to parse src="..." type="..." format
          const srcMatch = line.match(/src=["']([^"']+)["']/);
          const typeMatch = line.match(/type=["']([^"']+)["']/);
          if (srcMatch) {
            audioSources.push({
              src: srcMatch[1],
              type: typeMatch ? typeMatch[1] : 'audio/mpeg'
            });
          }
        }
      }
    }

    if (audioSources.length === 0) {
      return '';
    }

    const sourcesTags = audioSources
      .map(source => `<source src="${this.escapeHtml(source.src)}" type="${source.type}">`)
      .join('\n');

    return `<audio controls>
${sourcesTags}
Your browser does not support the audio element
</audio>`;
  }

  private parseVideo(block: string): string {
    const lines = block.split('\n');
    const sources: { src: string; type?: string }[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (/^\[\/video\]/i.test(line)) {
        break;
      }
      if (!line || line.startsWith('[video')) {
        continue;
      }

      const pipeMatch = line.match(/^(.+?)\|(.+?)$/);
      const srcMatch = line.match(/src=["']([^"']+)["']/i);
      const typeMatch = line.match(/type=["']([^"']+)["']/i);
      const src = pipeMatch ? pipeMatch[1].trim() : srcMatch?.[1] || line;
      const type = pipeMatch ? pipeMatch[2].trim() : typeMatch?.[1];

      const resolvedSrc = src ? this.resolveMediaUrl(src) : null;
      if (resolvedSrc && this.isVideoUrl(resolvedSrc)) {
        sources.push({ src: resolvedSrc, type });
      }
    }

    if (sources.length === 0) {
      return '';
    }

    if (sources.length === 1) {
      const embedUrl = this.getEmbedUrl(sources[0].src);
      if (embedUrl) {
        return `<div class="video-embed"><iframe src="${this.escapeHtml(embedUrl)}" title="Vídeo do post" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>`;
      }
    }

    const sourceTags = sources
      .map(source => {
        const typeAttribute = source.type ? ` type="${this.escapeHtml(source.type)}"` : '';
        return `<source src="${this.escapeHtml(source.src)}"${typeAttribute}>`;
      })
      .join('\n');

    return `<video controls playsinline preload="metadata">
${sourceTags}
Seu navegador não suporta a reprodução deste vídeo.
</video>`;
  }

  private isVideoUrl(value: string): boolean {
    try {
      const url = new URL(value);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  }

  private resolveMediaUrl(value: string): string | null {
    try {
      return new URL(value, this.post?.markdownPath || window.location.origin).toString();
    } catch {
      return null;
    }
  }

  private getEmbedUrl(value: string): string | null {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase().replace(/^www\./, '');

    if (hostname === 'youtube.com' || hostname === 'm.youtube.com' || hostname === 'youtube-nocookie.com') {
      const videoId = url.searchParams.get('v') || url.pathname.match(/^\/(?:embed\/|shorts\/|live\/)([^/?]+)/)?.[1];
      return videoId ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?rel=0` : null;
    }

    if (hostname === 'youtu.be') {
      const videoId = url.pathname.slice(1).split('/')[0];
      return videoId ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?rel=0` : null;
    }

    if (hostname === 'vimeo.com' || hostname === 'player.vimeo.com') {
      const videoId = url.pathname.match(/\/videos?\/(\d+)/)?.[1] || url.pathname.match(/^\/(\d+)/)?.[1];
      return videoId ? `https://player.vimeo.com/video/${videoId}` : null;
    }

    return null;
  }

  private escapeHtml(text: string): string {
    const map: { [key: string]: string } = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, (char) => map[char] || char);
  }
}
