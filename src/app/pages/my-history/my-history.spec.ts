import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { MyHistory } from './my-history';

describe('MinhaHistoria', () => {
  let component: MyHistory;
  let fixture: ComponentFixture<MyHistory>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyHistory, TranslateModule.forRoot()],
      providers: [provideZonelessChangeDetection()]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MyHistory);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('updates the displayed age on the birthday', () => {
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('pt', { DASHBOARD: { ACTUAL_AGE: 'Idade atual:', YEARS: 'anos' } });
    translate.use('pt');
    jasmine.clock().install();
    try {
      jasmine.clock().mockDate(new Date(2026, 9, 15, 12));
      fixture.changeDetectorRef.markForCheck();
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('.age').textContent).toContain('Idade atual: 21 anos');

      jasmine.clock().mockDate(new Date(2026, 9, 16, 12));
      fixture.changeDetectorRef.markForCheck();
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('.age').textContent).toContain('Idade atual: 22 anos');
    } finally {
      jasmine.clock().uninstall();
    }
  });
});
