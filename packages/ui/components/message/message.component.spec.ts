import { Component, signal, type WritableSignal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';

import { CwBubble } from '@cadenway/ui/components/bubble';
import { provideCwLocale } from '@cadenway/ui/core';

import { CwMessage } from './message.component';
import { CwMessageAvatar } from './message-avatar/message-avatar.component';
import { CwMessageGroup } from './message-group/message-group.component';
import { CwMessageThread } from './message-thread/message-thread.component';
import {
  provideCwMessageLabels,
  provideCwMessageThreadLabels,
  provideCwMessageToneLabels,
} from './message.providers';
import type { CwMessageStatus, CwMessageTimeFormatter } from './message.types';

/**
 * Function required
 *
 * @description
 * Requires an element or other value to be present in the fixture.
 *
 * @param {T | null | undefined} value - Value to check.
 *
 * @returns {T} The supplied non-null value.
 *
 * @throws {Error} When the value is null or undefined.
 */
function required<T>(value: T | null | undefined): T {
  if (value === null || value === undefined) throw new Error('Missing element');
  return value;
}

/**
 * Constant NOW
 *
 * @description
 * Reference time used by the message time tests.
 *
 * @type {Date}
 */
const NOW: Date = new Date(2026, 10, 12, 13, 0);

/**
 * Component Host
 *
 * @description
 * Exercises grouped, outgoing and system messages with a fixed reference time.
 */
@Component({
  imports: [CwBubble, CwMessage, CwMessageAvatar, CwMessageGroup, CwMessageThread],
  template: `
    <cw-message-group>
      <cw-message
        author="Karim Benali"
        [time]="first"
        [formatTime]="formatTime()"
        edited
        (reply)="events.set([...events(), 'reply'])"
      >
        <cw-message-avatar>KB</cw-message-avatar>
        <cw-bubble>I reproduced the bug.</cw-bubble>
        <cw-message-thread
          [count]="3"
          [lastReplyAt]="lastReply"
          [formatTime]="formatTime()"
          [participants]="['Karim Benali', 'Inès Duval']"
          (open)="events.set([...events(), 'thread'])"
        />
      </cw-message>
      <cw-message author="Karim Benali" [time]="second">
        <cw-message-avatar>KB</cw-message-avatar>
        <cw-bubble>Excel opens the CSV as Windows-1252.</cw-bubble>
      </cw-message>
      <cw-message
        variant="outgoing"
        [time]="justNow"
        [status]="status()"
        (retry)="events.set([...events(), 'retry'])"
        (remove)="events.set([...events(), 'remove'])"
      >
        <cw-bubble>I'll merge tonight.</cw-bubble>
      </cw-message>
    </cw-message-group>
    <cw-message
      variant="system"
      tone="warning"
      title="This comment mentions someone without access to the space."
      action="Invite"
      (actionClick)="events.set([...events(), 'invite'])"
      >Samuel Roux will not be notified.</cw-message
    >
    <cw-message
      variant="system"
      tone="error"
      title="Could not load the 12 previous messages."
      action="Reload"
      (retry)="events.set([...events(), 'reload'])"
    />
  `,
})
class Host {
  // #region Properties
  /**
   * Property first
   * @readonly
   *
   * @description
   * Timestamp of the first incoming message.
   *
   * @type {Date}
   */
  public readonly first: Date = new Date(2026, 10, 12, 10, 42);

  /**
   * Property second
   * @readonly
   *
   * @description
   * Timestamp of the following incoming message.
   *
   * @type {Date}
   */
  public readonly second: Date = new Date(2026, 10, 12, 10, 44);

  /**
   * Property justNow
   * @readonly
   *
   * @description
   * Outgoing message timestamp less than a minute before the reference time.
   *
   * @type {Date}
   */
  public readonly justNow: Date = new Date(2026, 10, 12, 12, 59, 40);

  /**
   * Property lastReply
   * @readonly
   *
   * @description
   * Timestamp of the last reply in the thread summary.
   *
   * @type {Date}
   */
  public readonly lastReply: Date = new Date(2026, 10, 12, 11, 5);

  /**
   * Property formatTime
   *
   * @description
   * Optional formatter supplied to both the message and the thread summary.
   *
   * @type {WritableSignal<CwMessageTimeFormatter | null>}
   * @readonly
   */
  public readonly formatTime: WritableSignal<CwMessageTimeFormatter | null> =
    signal<CwMessageTimeFormatter | null>(null);

  /**
   * Property status
   * @readonly
   *
   * @description
   * Sending state of the outgoing message.
   *
   * @type {WritableSignal<CwMessageStatus>}
   */
  public readonly status: WritableSignal<CwMessageStatus> = signal<CwMessageStatus>('sent');

  /**
   * Property events
   * @readonly
   *
   * @description
   * Actions emitted by the messages and thread summary.
   *
   * @type {WritableSignal<string[]>}
   */
  public readonly events: WritableSignal<string[]> = signal<string[]>([]);
  // #endregion
}

/**
 * Function articles
 *
 * @description
 * Finds regular message articles in the fixture.
 *
 * @param {HTMLElement} host - Container holding the messages.
 *
 * @returns {HTMLElement[]} Message articles in display order.
 */
function articles(host: HTMLElement): HTMLElement[] {
  return Array.from(host.querySelectorAll<HTMLElement>('[role="article"]'));
}

/**
 * Function buttonNamed
 *
 * @description
 * Finds a message action by accessible label or visible text.
 *
 * @param {HTMLElement} scope - Container holding candidate buttons.
 * @param {string} name - Expected accessible label or text.
 *
 * @returns {HTMLButtonElement} First matching button.
 *
 * @throws {Error} When no button has the requested name.
 */
function buttonNamed(scope: HTMLElement, name: string): HTMLButtonElement {
  const found: HTMLButtonElement | undefined = Array.from(scope.querySelectorAll('button')).find(
    (element) =>
      (element.getAttribute('aria-label') ?? element.textContent.replace(/\s+/g, ' ').trim()) ===
      name,
  );
  if (!found) throw new Error(`No button named ${name}`);
  return found;
}

/**
 * Function queued
 *
 * @description
 * Delivers a key press as incremental hydration hands it over once its `@defer` block hydrated:
 * after its browser dispatch ended, so its phase reads `Event.NONE` (0).
 *
 * @param {HTMLElement} target - Element the key was pressed on.
 * @param {string} key - Key pressed.
 * @param {number} keyCode - Legacy key code the CDK key manager reads.
 */
function queued(target: HTMLElement, key: string, keyCode: number): void {
  const event: KeyboardEvent = new KeyboardEvent('keydown', {
    key,
    keyCode,
    bubbles: true,
    cancelable: true,
  });
  Object.defineProperty(event, 'eventPhase', { value: 0 });
  target.dispatchEvent(event);
}

describe('CwMessage', () => {
  let fixture: ComponentFixture<Host>;
  let host: HTMLElement;
  let component: Host;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW);
    fixture = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    host = fixture.nativeElement as HTMLElement;
    component = fixture.componentInstance;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('is an article named by its author and time, with a header and a time element', () => {
    const [first]: HTMLElement[] = articles(host);

    expect(first.getAttribute('aria-label')).toBe('Karim Benali, 10:42 AM, edited');
    const time: HTMLTimeElement | null = first.querySelector('time');
    expect(time?.textContent.trim()).toBe('10:42 AM');
    expect(time?.getAttribute('datetime')).toBe(component.first.toISOString());
  });

  it('uses a consumer-provided timestamp format for messages and thread summaries', async () => {
    component.formatTime.set(
      (time: Date, now: Date): string =>
        `Recorded ${String(time.getHours())}h (${String(now.getFullYear())})`,
    );
    await fixture.whenStable();

    const [first]: HTMLElement[] = articles(host);
    expect(first.querySelector('time')?.textContent.trim()).toBe('Recorded 10h (2026)');
    expect(first.querySelector('time')?.getAttribute('datetime')).toBe(
      component.first.toISOString(),
    );
    expect(first.querySelector('cw-message-thread')?.textContent).toContain(
      'Last reply Recorded 11h (2026)',
    );
    expect(first.getAttribute('aria-label')).toContain('Recorded 10h');
  });

  it('groups the consecutive messages of one person and tightens their bubbles', () => {
    const [first, second]: HTMLElement[] = articles(host);
    const bubbles: (HTMLElement | null)[] = [first, second].map((article) =>
      article.querySelector<HTMLElement>('cw-bubble'),
    );

    expect(first.textContent).toContain('Karim Benali');
    expect(second.querySelector('time')).toBeNull();
    expect(second.querySelector('cw-message-avatar')?.getAttribute('aria-hidden')).toBe('true');
    expect(bubbles.map((bubble) => bubble?.dataset['position'])).toEqual(['first', 'last']);
    expect(bubbles[0]?.dataset['variant']).toBe('muted');
  });

  it('puts an outgoing message on the right, in secondary, with a relative time in its footer', () => {
    const outgoing: HTMLElement = articles(host)[2];
    const bubble: HTMLElement | null = outgoing.querySelector<HTMLElement>('cw-bubble');

    expect(outgoing.dataset['variant']).toBe('outgoing');
    expect(bubble?.dataset['variant']).toBe('secondary');
    expect(bubble?.dataset['align']).toBe('end');
    expect(outgoing.querySelector('time')?.textContent.trim()).toBe('just now');
  });

  it('says “Sending…” while sending and offers retry and delete when the sending failed', async () => {
    component.status.set('sending');
    await fixture.whenStable();
    const outgoing: HTMLElement = articles(host)[2];
    expect(outgoing.querySelector('[role="status"]')?.textContent).toContain('Sending…');

    component.status.set('failed');
    await fixture.whenStable();
    const alert: HTMLElement | null = outgoing.querySelector<HTMLElement>('[role="alert"]');
    expect(alert?.textContent).toContain('Error: Failed to send');
    buttonNamed(required(alert), 'Retry').click();
    buttonNamed(required(alert), 'Delete').click();
    expect(component.events()).toEqual(['retry', 'remove']);
  });

  it('offers a toolbar of actions that the arrow keys move through', () => {
    const [first]: HTMLElement[] = articles(host);
    const toolbar: HTMLElement = required(first.querySelector<HTMLElement>('[role="toolbar"]'));
    expect(toolbar.getAttribute('aria-label')).toBe('Message actions');

    const react: HTMLButtonElement = buttonNamed(toolbar, 'React');
    react.focus();
    react.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(document.activeElement).toBe(buttonNamed(toolbar, 'Reply'));

    buttonNamed(toolbar, 'Reply').click();
    expect(component.events()).toEqual(['reply']);
  });

  it('leaves the focus on another control when a key queued before hydration replays', () => {
    const [first]: HTMLElement[] = articles(host);
    const toolbar: HTMLElement = required(first.querySelector<HTMLElement>('[role="toolbar"]'));
    const react: HTMLButtonElement = buttonNamed(toolbar, 'React');
    react.focus();
    const outside: HTMLInputElement = document.body.appendChild(document.createElement('input'));
    outside.focus();
    try {
      queued(react, 'ArrowRight', 39);
      expect(document.activeElement).toBe(outside);

      // While the focus is still in the group, a queued key moves it as a live one does.
      react.focus();
      queued(react, 'ArrowRight', 39);
      expect(document.activeElement).toBe(buttonNamed(toolbar, 'Reply'));
    } finally {
      outside.remove();
    }
  });

  it('summarizes the thread and opens it', () => {
    const thread: HTMLButtonElement | undefined = Array.from(host.querySelectorAll('button')).find(
      (element) => element.textContent.includes('3 replies'),
    );
    // The avatars of the participants are hidden: the summary is named by its texts.
    expect(thread?.querySelector('[aria-hidden="true"]')?.textContent).toContain('KB');
    expect(thread?.textContent).toContain('Last reply at 11:05 AM');

    thread?.click();

    expect(component.events()).toEqual(['thread']);
  });

  it('draws system notices with their tone word, role and action', () => {
    const notice: HTMLElement | null = host.querySelector<HTMLElement>(
      'cw-message[data-tone="warning"]',
    );
    expect(notice?.getAttribute('role')).toBe('status');
    expect(notice?.textContent).toContain('Warning:');
    expect(notice?.textContent).toContain('Samuel Roux will not be notified.');
    buttonNamed(required(notice), 'Invite').click();

    const error: HTMLElement | null = host.querySelector<HTMLElement>(
      'cw-message[data-tone="error"]',
    );
    expect(error?.getAttribute('role')).toBe('alert');
    buttonNamed(required(error), 'Reload').click();

    expect(component.events()).toEqual(['invite', 'reload']);
  });
});

describe('provideCwLocale', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideCwLocale('de-DE')] });
  });

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 10, 13, 13));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('formats yesterday and the last reply time in the provided locale', () => {
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.detectChanges();
    const [first]: HTMLElement[] = articles(fixture.nativeElement as HTMLElement);

    expect(first.querySelector('time')?.textContent.trim()).toBe('gestern 10:42');
    expect(first.getAttribute('aria-label')).toBe('Karim Benali, gestern 10:42, edited');
    expect(first.querySelector('cw-message-thread')?.textContent).toContain(
      'Last reply gestern 11:05',
    );
  });
});

describe('message label providers', () => {
  it('replaces message, thread and tone text', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideCwMessageLabels({ edited: 'revised' }),
        provideCwMessageThreadLabels({ replies: 'comments' }),
        provideCwMessageToneLabels({ warning: 'Heads-up' }),
      ],
    });
    const fixture: ComponentFixture<Host> = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const text: string = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('revised');
    expect(text).toContain('3 comments');
    expect(text).toContain('Heads-up');
  });
});
