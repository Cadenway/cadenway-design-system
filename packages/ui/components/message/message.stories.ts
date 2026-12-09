import { CwAttachment } from '@cadenway/ui/components/attachment';
import { CwAvatar } from '@cadenway/ui/components/avatar';
import {
  CwBubble,
  CwBubbleQuote,
  CwBubbleReaction,
  CwBubbleReactions,
} from '@cadenway/ui/components/bubble';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwMessage } from './message.component';
import { CwMessageAvatar } from './message-avatar/message-avatar.component';
import { CwMessageGroup } from './message-group/message-group.component';
import { CwMessageNote } from './message-note/message-note.component';
import { CwMessageThread } from './message-thread/message-thread.component';
import type { CwMessageTimeFormatter } from './message.types';

/**
 * Constant meta
 *
 * @description
 * Message, every state of its sheet in the Design System artifact, in the light and the dark theme.
 * Copy from the mockup (`App.dc.html`, comments tab). Times are relative to the moment the story
 * renders.
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Message',
  decorators: [
    moduleMetadata({
      imports: [
        CwAttachment,
        CwAvatar,
        CwBubble,
        CwBubbleQuote,
        CwBubbleReaction,
        CwBubbleReactions,
        CwMessage,
        CwMessageAvatar,
        CwMessageGroup,
        CwMessageNote,
        CwMessageThread,
      ],
    }),
  ],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook story for the message examples.
 *
 * @type {StoryObj}
 */
type Story = StoryObj;

/**
 * Function absoluteTime
 *
 * @description
 * Formats a timestamp with an absolute date for the customizable-time example.
 *
 * @param {Date} time - Message or reply timestamp.
 * @returns {string} Date formatted for the example.
 */
const absoluteTime: CwMessageTimeFormatter = (time: Date): string =>
  new Intl.DateTimeFormat('en-US', { dateStyle: 'long' }).format(time);

/** Message and reply dates formatted by the consumer. */
export const CustomTime: Story = {
  render: () => ({
    props: { time: new Date(2026, 10, 12), formatTime: absoluteTime },
    template: `
      <cw-message class="max-w-xl" author="Camille" [time]="time" [formatTime]="formatTime">
        <cw-bubble>A dated message.</cw-bubble>
        <cw-message-thread [count]="1" [lastReplyAt]="time" [formatTime]="formatTime" />
      </cw-message>`,
  }),
};

/**
 * Function ago
 *
 * @description
 * Creates a timestamp relative to the time the story renders.
 *
 * @param {number} minutes - Number of minutes before the current time.
 *
 * @returns {Date} Corresponding timestamp.
 */
function ago(minutes: number): Date {
  return new Date(Date.now() - minutes * 60_000);
}

/**
 * Function light
 *
 * @description
 * Finds the light-theme story container.
 *
 * @param {HTMLElement} canvasElement - Story canvas containing the theme scopes.
 *
 * @returns {HTMLElement} Container for the light theme.
 *
 * @throws {Error} When the light-theme container is missing.
 */
function light(canvasElement: HTMLElement): HTMLElement {
  const scope: HTMLElement | null =
    canvasElement.querySelector<HTMLElement>('[data-theme="light"]');
  if (!scope) throw new Error('Light theme scope missing');
  return scope;
}

/**
 * Function tokenColor
 *
 * @description
 * Resolves a design token to the `rgb()` color it paints inside a scope, so an icon color can be
 * compared with the token it is meant to show.
 *
 * @param {HTMLElement} scope - Themed container the token is resolved in.
 * @param {string} token - Token name without the leading dashes, such as `jade`.
 *
 * @returns {string} Computed `rgb()` value of the token.
 */
function tokenColor(scope: HTMLElement, token: string): string {
  const probe: HTMLSpanElement = document.createElement('span');
  probe.style.color = `var(--${token})`;
  scope.append(probe);
  const color: string = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

/**
 * Function colorOf
 *
 * @description
 * Reads the computed `color` of an element the story expects to exist.
 *
 * @param {Element | null} element - Element to read, typically an `ng-icon`.
 *
 * @returns {string} Computed `rgb()` color of the element.
 *
 * @throws {Error} When the element is missing.
 */
function colorOf(element: Element | null): string {
  if (!element) throw new Error('Element missing');
  return getComputedStyle(element).color;
} /** Incoming, outgoing and a `default` system notice. */
export const Variants: Story = {
  render: () => ({
    props: { incoming: ago(90), outgoing: ago(85) },
    template: `
      <cw-message-group class="max-w-xl">
        <cw-message author="Karim Benali" [time]="incoming">
          <cw-message-avatar><cw-avatar name="Karim Benali" /></cw-message-avatar>
          <cw-bubble>I reproduced the bug: Excel opens the CSV as Windows-1252.</cw-bubble>
        </cw-message>
        <cw-message variant="outgoing" [time]="outgoing">
          <cw-bubble>Thanks, I'll review it once it's in review.</cw-bubble>
        </cw-message>
        <cw-message variant="system" icon="lightning" title="Automation “Done → archive” is on">
          The task will be archived 7 days after it moves to Done.
        </cw-message>
      </cw-message-group>`,
  }),
};

/** Consecutive messages of one person: one avatar and header, tightened corners, reactions. */
export const Grouped: Story = {
  render: () => ({
    props: { first: ago(30), second: ago(28), liked: true },
    template: `
      <cw-message-group class="max-w-xl">
        <cw-message author="Inès Duval" [time]="first" edited>
          <cw-message-avatar><cw-avatar name="Inès Duval" /></cw-message-avatar>
          <cw-bubble>The Calendar mockup is ready.</cw-bubble>
        </cw-message>
        <cw-message author="Inès Duval" [time]="second">
          <cw-message-avatar><cw-avatar name="Inès Duval" /></cw-message-avatar>
          <cw-bubble>
            <a href="#karim">@Karim Benali</a> can you check drag and drop?
            <cw-bubble-reactions>
              <button cwBubbleReaction icon="thumbs-up" label="D'accord" [count]="2" [(pressed)]="liked"></button>
              <button cwBubbleReaction icon="eyes" label="Je regarde" [count]="1"></button>
            </cw-bubble-reactions>
          </cw-bubble>
        </cw-message>
      </cw-message-group>`,
  }),
};

/** The assistant: writing (`busy`), then an answer with a warning tone. */
export const Assistant: Story = {
  render: () => ({
    props: { writing: ago(1), answer: ago(0) },
    template: `
      <cw-message-group class="max-w-xl">
        <cw-message author="Assistant Cadenway" [time]="writing" busy>
          <cw-message-avatar icon="sparkle" />
          <cw-bubble>Reading 48 comments…</cw-bubble>
        </cw-message>
        <cw-message author="Assistant Cadenway" [time]="answer">
          <cw-message-avatar icon="sparkle" />
          <cw-bubble tone="warning" title="Incomplete answer">The context limit was reached: only the last 40 comments were read.</cw-bubble>
        </cw-message>
      </cw-message-group>`,
  }),
};

/** Attachments after the bubble, a state note and the thread summary. */
export const AttachmentsAndThread: Story = {
  render: () => ({
    props: { time: ago(70), lastReply: ago(65) },
    template: `
      <cw-message class="max-w-xl" author="Karim Benali" [time]="time" tone="warning" title="1 attachment blocked: migrate.exe, file type not allowed.">
        <cw-message-avatar><cw-avatar name="Karim Benali" /></cw-message-avatar>
        <cw-bubble>Before and after the fix:</cw-bubble>
        <cw-attachment name="capture-excel.png" [fileSize]="319488" />
        <cw-attachment name="specs-export.pdf" [fileSize]="188416" />
        <cw-message-thread [count]="3" [lastReplyAt]="lastReply" [participants]="['Karim Benali', 'Inès Duval']" />
      </cw-message>`,
  }),
};

/** State notes under the bubble: information, success, warning. */
export const StateNotes: Story = {
  render: () => ({
    props: { time: ago(20) },
    template: `
      <div class="flex max-w-xl flex-col gap-4">
        <cw-message variant="outgoing" [time]="time" tone="info" title="Edited · only visible to you">
          <cw-bubble>I'll review the PR after lunch.</cw-bubble>
        </cw-message>
        <cw-message variant="outgoing" [time]="time" tone="success" title="Converted to task CAD-493">
          <cw-bubble>Add a test for accents.</cw-bubble>
        </cw-message>
        <cw-message author="Léa Martin" [time]="time">
          <cw-message-avatar><cw-avatar name="Léa Martin" /></cw-message-avatar>
          <cw-bubble>Maquettes ici : drive-partage.example/cal</cw-bubble>
          <cw-message-note tone="warning">External link flagged: domain not approved by the instance.</cw-message-note>
        </cw-message>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    const tones: string[] = ['primary', 'jade', 'balise'];
    const noteIcons: (HTMLElement | null)[] = Array.from(
      scope.querySelectorAll('cw-message-note'),
    ).map((note) => note.querySelector<HTMLElement>('ng-icon'));
    await expect(noteIcons).toHaveLength(tones.length);
    for (const [index, icon] of noteIcons.entries()) {
      await expect(colorOf(icon)).toBe(tokenColor(scope, tones[index]));
    }
  },
};

/** Sending (“Sending…”) and failed sending (Retry, Delete). */
export const SendingAndFailed: Story = {
  render: () => ({
    props: { time: ago(0) },
    template: `
      <div class="flex max-w-xl flex-col gap-4">
        <cw-message variant="outgoing" [time]="time" status="sending">
          <cw-bubble>Tested on Excel 2019: accents come through.</cw-bubble>
        </cw-message>
        <cw-message variant="outgoing" [time]="time" status="failed">
          <cw-bubble>Je fusionne ce soir.</cw-bubble>
        </cw-message>
      </div>`,
  }),
};

/** System notices in every tone; the error one is an alert with Retry. */
export const SystemTones: Story = {
  render: () => ({
    template: `
      <div class="grid max-w-3xl grid-cols-2 gap-3">
        <cw-message variant="system" tone="info" title="This thread is visible to the whole Product team.">12 people can read and reply.</cw-message>
        <cw-message variant="system" tone="success" title="Task merged with CAD-471.">Comments and attachments are gathered here.</cw-message>
        <cw-message variant="system" tone="warning" action="Invite" title="This comment mentions someone without access to the space.">Samuel Roux will not be notified.</cw-message>
        <cw-message variant="system" tone="error" action="Retry" title="Could not load the 12 previous messages.">Check your connection, then try again.</cw-message>
      </div>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: HTMLElement = light(canvasElement);
    const tones: string[] = ['primary', 'jade', 'balise', 'destructive'];
    const icons: (HTMLElement | null)[] = Array.from(scope.querySelectorAll('cw-message')).map(
      (message) => message.querySelector<HTMLElement>('ng-icon'),
    );
    await expect(icons).toHaveLength(tones.length);
    for (const [index, icon] of icons.entries()) {
      await expect(colorOf(icon)).toBe(tokenColor(scope, tones[index]));
    }
  },
};

/** Keyboard: Tab reaches the action bar, which appears; the arrows move through it. */
export const Keyboard: Story = {
  render: () => ({
    props: { time: ago(10) },
    template: `
      <cw-message class="max-w-xl" author="Karim Benali" [time]="time">
        <cw-message-avatar><cw-avatar name="Karim Benali" /></cw-message-avatar>
        <cw-bubble>I reproduced the bug.</cw-bubble>
      </cw-message>`,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: { getByRole: (role: string, options: { name: string }) => HTMLElement } = within(
      light(canvasElement),
    );
    const toolbar: HTMLElement = scope.getByRole('toolbar', { name: 'Message actions' });

    await userEvent.tab();
    await expect(within(toolbar).getByRole('button', { name: 'React' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(within(toolbar).getByRole('button', { name: 'Reply' })).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(within(toolbar).getByRole('button', { name: 'More actions' })).toHaveFocus();
  },
};
