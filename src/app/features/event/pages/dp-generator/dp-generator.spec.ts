import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import DpGenerator from './dp-generator';
import { EventConfigService } from '../../services/event-config.service';
import { RoleService } from '../../../../core/auth/services/role.service';
import { EVENT_CONFIG } from '../../../../config/event.config';

describe('DpGenerator (DevFest Kivu 2026 Studio)', () => {
  let component: DpGenerator;
  let fixture: ComponentFixture<DpGenerator>;
  let isAdminSignal = signal(false);

  beforeEach(async () => {
    isAdminSignal = signal(false);

    const mockEventConfigService = {
      eventDocument: signal<any>(null),
      year: 2026,
      edition: 2026,
      name: 'DevFest Kivu',
      fullName: 'DevFest Kivu 2026',
      date: EVENT_CONFIG.date,
      venue: EVENT_CONFIG.venue,
      agenda: EVENT_CONFIG.agenda,
      getFormattedDateRange: () => '4 - 5 Décembre 2026',
      getFormattedDateBadge: () => '4 - 5 Décembre 2026 • Bukavu, RD Congo',
    };

    const mockRoleService = {
      isAdmin: isAdminSignal,
      isLoadingProfile: signal(false),
    };

    await TestBed.configureTestingModule({
      imports: [DpGenerator],
      providers: [
        { provide: EventConfigService, useValue: mockEventConfigService },
        { provide: RoleService, useValue: mockRoleService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DpGenerator);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders the 1080x1080 Bento 2026 DP poster immediately without blocking upload', () => {
    const el = fixture.nativeElement as HTMLElement;
    const captureZone = el.querySelector('#dp-capture-zone-generator');
    expect(captureZone).toBeTruthy();
    expect(captureZone?.textContent).toContain('2026');
    expect(captureZone?.textContent).toContain('4 - 5 Décembre 2026');
    expect(captureZone?.textContent).toContain('Google');
  });

  it('switches between Bento 2026 (classic) and Kivu Collector (bold) templates and 6 colorways', () => {
    component.fullName = 'Aksanti Bahiga';
    component.subtitle = 'GDG Lead • @aksanti';
    component.quote = 'De Bukavu au monde, le code nous unit.';
    component.setTemplate('bold');
    component.setColorway('obsidian');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const captureZone = el.querySelector('#dp-capture-zone-generator');
    expect(captureZone?.textContent).toContain('Aksanti Bahiga');
    expect(captureZone?.textContent).toContain('GDG Lead • @aksanti');
    expect(captureZone?.textContent).toContain('De Bukavu au monde, le code nous unit.');
    expect(component.activePalette().isDark).toBeTrue();
  });

  it('renders all 3 HD 1080x1080 profile avatar styles cleanly', () => {
    component.setActiveTab('profile');
    component.fullName = 'Fatu Kivu';
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('#dp-capture-zone-profile')?.textContent).toContain('Fatu Kivu');

    component.setProfileStyle('kivu');
    fixture.detectChanges();
    expect(el.querySelector('#dp-capture-zone-profile')?.textContent).toContain('BUKAVU');

    component.setProfileStyle('minimalist');
    fixture.detectChanges();
    expect(el.querySelector('#dp-capture-zone-profile')?.textContent).toContain('DevFest Kivu');
  });

  it('allows any visitor to switch badge roles publicly without logging in', () => {
    component.selectRole('speaker');
    fixture.detectChanges();
    expect(component.effectiveRole()).toBe('speaker');
    expect(fixture.nativeElement.querySelector('#dp-capture-zone-generator')?.textContent).toContain(
      'SPEAKER',
    );

    component.selectRole('organizer');
    fixture.detectChanges();
    expect(component.effectiveRole()).toBe('organizer');
    expect(fixture.nativeElement.querySelector('#dp-capture-zone-generator')?.textContent).toContain(
      'ORGANIZER',
    );
  });

  it('generates unique randomized export filenames based on user name and mode', () => {
    component.fullName = 'Trésor Mfalme';
    const dpName1 = (component as any).buildExportFileName(false) as string;
    const dpName2 = (component as any).buildExportFileName(false) as string;
    const avatarName = (component as any).buildExportFileName(true) as string;

    expect(dpName1).toMatch(/^tresor-mfalme-dp-2026-[a-z0-9]{6}\.png$/);
    expect(avatarName).toMatch(/^tresor-mfalme-avatar-2026-[a-z0-9]{6}\.png$/);
    expect(dpName1).not.toBe(dpName2);
  });

  it('opens the cropper dialog with visible content and applies cropped portrait cleanly', (done) => {
    const samplePng =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    (component as any).openCropperModal(samplePng);
    fixture.detectChanges();

    expect(component.isCropperOpen()).toBeTrue();
    const dialogEl = fixture.nativeElement.querySelector('dialog.kivu-cropper-dialog') as HTMLDialogElement;
    expect(dialogEl).toBeTruthy();
    expect(dialogEl.hasAttribute('open')).toBeTrue();
    expect(dialogEl.textContent).toContain('Recadrez votre portrait');

    requestAnimationFrame(() => {
      fixture.detectChanges();
      expect(component.imageBase64()).toBe(samplePng);
      component.tempCroppedImage.set(samplePng);
      component.confirmCrop();
      fixture.detectChanges();
      expect(component.isCropperOpen()).toBeFalse();
      expect(component.previewImage).toBe(samplePng);
      done();
    });
  });
});
