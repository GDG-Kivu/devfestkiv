import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import FeedbackPage from './feedback';
import { EventConfigService } from '../../services/event-config.service';
import { FirestoreService } from '../../../../core/firestore/firestore.service';
import { EVENT_CONFIG } from '../../../../config/event.config';

describe('FeedbackPage (DevFest Kivu 2026 Fullscreen Animated)', () => {
  let component: FeedbackPage;
  let fixture: ComponentFixture<FeedbackPage>;
  let submitSpy: jasmine.Spy;

  beforeEach(async () => {
    submitSpy = jasmine.createSpy('submitEventFeedback').and.resolveTo('fb-123');

    const mockEventConfigService = {
      year: 2026,
      edition: 2026,
      name: 'DevFest Kivu',
      fullName: 'DevFest Kivu 2026',
      date: EVENT_CONFIG.date,
      venue: EVENT_CONFIG.venue,
      agenda: EVENT_CONFIG.agenda,
      getFestivalDays: () => [
        { dayNumber: 1, date: '4 Déc' },
        { dayNumber: 2, date: '5 Déc' },
      ],
    };

    const mockFirestoreService = {
      getEventCollection: () => of([{ name: 'Aksanti Bahiga' }, { name: 'Arthur Kaza' }]),
      submitEventFeedback: submitSpy,
    };

    await TestBed.configureTestingModule({
      imports: [FeedbackPage],
      providers: [
        provideRouter([]),
        { provide: EventConfigService, useValue: mockEventConfigService },
        { provide: FirestoreService, useValue: mockFirestoreService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FeedbackPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('starts on the fullscreen welcome intro with typewriter prompt and enters step 1 on start', () => {
    expect(component.currentStep()).toBe(-1);
    component.completeTypewriterNow();
    expect(component.typedPrompt()).toContain('DevFest Kivu 2026');

    component.startExperience();
    expect(component.currentStep()).toBe(0);
  });

  it('blocks advancing from step 1 until overall rating and NPS score are selected', () => {
    component.startExperience();
    component.nextStep();
    expect(component.currentStep()).toBe(0);
    expect(component.errorMessage()).toBeTruthy();

    component.selectVibe(5);
    component.selectNps(10);
    component.nextStep();
    expect(component.currentStep()).toBe(1);
    expect(component.errorMessage()).toBeNull();
  });

  it('exposes real 2026 Hackathon & Agentic Era highlights and loads speakers from Firestore', () => {
    expect(component.highlightChips).toContain('Hackathon & Défis Builders');
    expect(component.highlightChips).not.toContain('Web & Angular');
    expect(component.speakers()).toEqual(['Aksanti Bahiga', 'Arthur Kaza']);

    component.toggleHighlight('Hackathon & Défis Builders');
    component.selectSpeaker('Arthur Kaza');
    component.setAxisRating('talks', 5);
    component.toggleTopic2027('Plus de Hackathons & Challenges');

    expect(component.highlights()).toContain('Hackathon & Défis Builders');
    expect(component.favoriteSpeaker()).toBe('Arthur Kaza');
    expect(component.ratings().talks).toBe(5);
    expect(component.topics2027()).toContain('Plus de Hackathons & Challenges');
  });

  it('submits a complete anonymous payload to Firestore and shows thank-you screen', async () => {
    component.startExperience();
    component.selectVibe(5);
    component.selectNps(9);
    component.selectRole('attendee');
    component.toggleDay('Jour 1 — Journée Technique & Hackathon (4 Déc)');
    component.toggleHighlight('Hackathon & Défis Builders');
    component.setAxisRating('talks', 5);
    component.setAxisRating('venue', 4);
    component.bestMemory.set('Le hackathon était incroyable à Bukavu !');
    expect(component.canSubmit()).toBeTrue();

    await component.submitFeedback();
    fixture.detectChanges();

    expect(submitSpy).toHaveBeenCalledTimes(1);
    const sentPayload = submitSpy.calls.mostRecent().args[0];
    expect(sentPayload.overallRating).toBe(5);
    expect(sentPayload.npsScore).toBe(9);
    expect(sentPayload.highlights).toContain('Hackathon & Défis Builders');
    expect(sentPayload.name).toBe('');
    expect(sentPayload.email).toBe('');
    expect(component.submitted()).toBeTrue();
    expect(fixture.nativeElement.textContent).toContain('AVIS ENREGISTRÉ AVEC SUCCÈS');
  });
});
