import { CwButton } from '@cadenway/ui/components/button';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CwQuestionnaire } from './questionnaire.component';
import { CwQuestionnaireActions } from './questionnaire-actions/questionnaire-actions.component';
import { CwQuestionnaireChoice } from './questionnaire-choice/questionnaire-choice.component';
import { CwQuestionnaireDescription } from './questionnaire-description/questionnaire-description.component';
import { CwQuestionnaireDone } from './questionnaire-done/questionnaire-done.component';
import { CwQuestionnaireProgress } from './questionnaire-progress/questionnaire-progress.component';
import { CwQuestionnaireQuestion } from './questionnaire-question/questionnaire-question.component';
import { CwQuestionnaireTitle } from './questionnaire-title/questionnaire-title.directive';
import type { CwQuestionnaireSummaryItem } from './questionnaire.types';

/**
 * Constant meta
 *
 * @description
 * Questionnaire states in light and dark themes from the “Report a bug” example.
 *
 * @type {Meta}
 */
const meta: Meta = {
  title: 'UI/Questionnaire',
  decorators: [
    moduleMetadata({
      imports: [
        CwButton,
        CwQuestionnaire,
        CwQuestionnaireActions,
        CwQuestionnaireChoice,
        CwQuestionnaireDescription,
        CwQuestionnaireDone,
        CwQuestionnaireProgress,
        CwQuestionnaireQuestion,
        CwQuestionnaireTitle,
      ],
    }),
  ],
};

export default meta;

/**
 * Type Story
 *
 * @description
 * Storybook configuration for questionnaire examples.
 *
 * @type {StoryObj}
 */
type Story = StoryObj;

/**
 * Function light
 *
 * @description
 * Finds the light theme section of the story canvas.
 *
 * @param {HTMLElement} canvasElement - Canvas containing the themed examples.
 * @returns {HTMLElement} Light theme section.
 */
function light(canvasElement: HTMLElement): HTMLElement {
  const scope: HTMLElement | null =
    canvasElement.querySelector<HTMLElement>('[data-theme="light"]');
  if (!scope) throw new Error('Light theme scope missing');
  return scope;
}

/**
 * Constant FORM
 *
 * @description
 * Shared questionnaire markup for the example stories.
 *
 * @type {string}
 */
const FORM: string = `
  <form cwQuestionnaire class="max-w-sm" title="Report a bug" [(step)]="step" [shortcuts]="shortcuts">
    <cw-questionnaire-progress />
    <fieldset cwQuestionnaireQuestion name="type" required [(value)]="type">
      <legend cwQuestionnaireTitle>What kind of request?</legend>
      <cw-questionnaire-description>It becomes a task in the Product space.</cw-questionnaire-description>
      <label cwQuestionnaireChoice value="bug" description="Something is not working.">Bug</label>
      <label cwQuestionnaireChoice value="feature" description="An idea to improve Cadenway.">New feature</label>
      <label cwQuestionnaireChoice value="question" description="Help using Cadenway.">Question</label>
      <label cwQuestionnaireChoice value="access" description="Admins only." disabled>Access request</label>
    </fieldset>
    <fieldset cwQuestionnaireQuestion name="views" type="multiple" [(value)]="views">
      <legend cwQuestionnaireTitle>Which views are affected?</legend>
      <cw-questionnaire-description>Several answers allowed · optional.</cw-questionnaire-description>
      <label cwQuestionnaireChoice value="list">List</label>
      <label cwQuestionnaireChoice value="board">Board</label>
      <label cwQuestionnaireChoice value="calendar">Calendar</label>
      <label cwQuestionnaireChoice value="other" other [(otherText)]="otherView">Other</label>
    </fieldset>
    <fieldset cwQuestionnaireQuestion name="severity" required>
      <legend cwQuestionnaireTitle>How severe?</legend>
      <cw-questionnaire-description>Required.</cw-questionnaire-description>
      <label cwQuestionnaireChoice value="blocking">Blocking</label>
      <label cwQuestionnaireChoice value="annoying">Annoying</label>
      <label cwQuestionnaireChoice value="minor">Minor</label>
    </fieldset>
    <cw-questionnaire-actions />
    <cw-questionnaire-done [summary]="summary">
      It becomes task <span class="font-mono text-foreground">CAD-491</span> in Product.
      <button cwButton variant="outline" size="sm" type="button">View task</button>
    </cw-questionnaire-done>
  </form>`;

/**
 * Constant SUMMARY
 *
 * @description
 * Example answers displayed on the confirmation screen.
 *
 * @type {CwQuestionnaireSummaryItem[]}
 */
const SUMMARY: CwQuestionnaireSummaryItem[] = [
  { label: 'Type', value: 'New feature' },
  { label: 'Views', value: 'List, Calendar, Gantt view' },
  { label: 'Severity', value: 'Annoying' },
];

/** Single choice with the letter keys A, B, C; D is disabled. */
export const SingleChoice: Story = {
  render: () => ({
    props: {
      step: 0,
      shortcuts: 'letters',
      type: 'feature',
      views: [],
      otherView: '',
      summary: SUMMARY,
    },
    template: FORM,
  }),
};

/** Multiple choice with “Other” and its field; “Skip” for an optional question. */
export const MultipleWithOther: Story = {
  render: () => ({
    props: {
      step: 1,
      shortcuts: 'letters',
      type: 'feature',
      views: ['list', 'calendar', 'other'],
      otherView: 'Gantt view',
      summary: SUMMARY,
    },
    template: FORM,
  }),
};

/** A required answer missing on “Submit”, without letter keys. */
export const RequiredError: Story = {
  render: () => ({
    props: {
      step: 2,
      shortcuts: 'none',
      type: 'feature',
      views: [],
      otherView: '',
      summary: SUMMARY,
    },
    template: FORM,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options: { name: string | RegExp }) => HTMLElement;
      getByText: (text: string) => HTMLElement;
    } = within(light(canvasElement));
    await userEvent.click(scope.getByRole('button', { name: 'Submit' }));
    await expect(scope.getByText('Choose an answer to continue.')).toBeInTheDocument();
    await expect(scope.getByRole('radio', { name: /Blocking/ })).toHaveFocus();
  },
};

/** Keyboard: letters pick, Enter moves on, the next legend takes the focus; then the confirmation. */
export const Keyboard: Story = {
  render: () => ({
    props: {
      step: 0,
      shortcuts: 'letters',
      type: null,
      views: [],
      otherView: '',
      summary: SUMMARY,
    },
    template: FORM,
  }),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const scope: {
      getByRole: (role: string, options?: { name: string | RegExp }) => HTMLElement;
      getByText: (text: string) => HTMLElement;
    } = within(light(canvasElement));
    await userEvent.tab();
    await userEvent.keyboard('b');
    await expect(scope.getByRole('radio', { name: /^B, New feature/ })).toBeChecked();
    await userEvent.keyboard('{Enter}');
    await expect(scope.getByText('Which views are affected?')).toHaveFocus();
    await userEvent.click(scope.getByRole('button', { name: 'Skip' }));
    await userEvent.click(scope.getByRole('radio', { name: /^B, Annoying/ }));
    await userEvent.click(scope.getByRole('button', { name: 'Submit' }));
    await expect(scope.getByRole('status')).toHaveTextContent('Request sent');
  },
};
