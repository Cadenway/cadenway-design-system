import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect } from 'storybook/test';

/**
 * The foundations of `@cadenway/tokens`, rendered in the light and the dark theme side by side:
 * colors, type scale, radii, shadows and motion. Values come from the Design System artifact
 * (`project/tokens.json` version 17); the play functions check that the variables resolve, which
 * proves the import order of `src/styles.css` and the `data-theme` switch.
 */
const meta: Meta = {
  title: 'Foundations',
  // The foundations lay out the light and the dark theme themselves.
  parameters: { themes: false },
};

export default meta;

type Story = StoryObj;

interface Swatch {
  readonly name: string;
  readonly utility: string;
  readonly role: string;
}

/** Primitive colors, in the order of tokens.json, with the Tailwind utility that paints them. */
const PRIMITIVES: readonly Swatch[] = [
  { name: 'canvas', utility: 'bg-canvas', role: 'App background behind panels' },
  { name: 'surface', utility: 'bg-surface', role: 'Panels, cards, sidebar' },
  { name: 'surface-muted', utility: 'bg-surface-muted', role: 'Hollows: Kbd, Skeleton' },
  { name: 'surface-overlay', utility: 'bg-surface-overlay', role: 'Menus, dialogs, toasts' },
  { name: 'stone', utility: 'bg-stone', role: 'Neutral fill: secondary' },
  { name: 'hover', utility: 'bg-hover', role: 'Hover veil' },
  { name: 'selected', utility: 'bg-selected', role: 'Selection veil' },
  { name: 'focus', utility: 'bg-focus', role: 'Keyboard focus ring' },
  { name: 'line', utility: 'bg-line', role: 'Separators, cards' },
  { name: 'line-strong', utility: 'bg-line-strong', role: 'Field borders' },
  { name: 'line-control', utility: 'bg-line-control', role: 'Checkbox, radio, switch off' },
  { name: 'track', utility: 'bg-track', role: 'Progress and slider tracks' },
  { name: 'ink', utility: 'bg-ink', role: 'Text' },
  { name: 'ink-muted', utility: 'bg-ink-muted', role: 'Secondary text' },
  { name: 'grenat', utility: 'bg-grenat', role: 'Blocked, urgent, destructive' },
  { name: 'grenat-soft', utility: 'bg-grenat-soft', role: 'Error badge and banner background' },
  { name: 'grenat-text', utility: 'bg-grenat-text', role: 'Error text on canvas' },
  { name: 'amethyste', utility: 'bg-amethyste', role: 'Primary: links, active icon' },
  { name: 'balise', utility: 'bg-balise', role: 'In progress icon' },
  { name: 'balise-text', utility: 'bg-balise-text', role: 'Amber text' },
  { name: 'jade', utility: 'bg-jade', role: 'Done, progress' },
  { name: 'jade-soft', utility: 'bg-jade-soft', role: 'Added diff lines' },
  { name: 'jade-text', utility: 'bg-jade-text', role: 'Green text' },
];

/** The eight hues the mockup adds for statuses, priorities, spaces and labels. */
const EXTENSION: readonly Swatch[] = [
  { name: 'cornaline', utility: 'bg-cornaline', role: 'In review, high priority' },
  { name: 'indigo', utility: 'bg-indigo', role: 'Space and label color' },
  { name: 'azur', utility: 'bg-azur', role: 'Space and label color' },
  { name: 'lagon', utility: 'bg-lagon', role: 'Space and label color' },
  { name: 'olive', utility: 'bg-olive', role: 'Space and label color' },
  { name: 'rose', utility: 'bg-rose', role: 'Space and label color' },
  { name: 'fuchsia', utility: 'bg-fuchsia', role: 'Space and label color' },
  { name: 'ardoise', utility: 'bg-ardoise', role: 'Space and label color' },
];

const THEMES = ['light', 'dark'] as const;

/** Renders a template once per theme, each inside its own `data-theme` scope. */
function inBothThemes(body: string): string {
  return `
    <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      @for (theme of themes; track theme) {
        <section [attr.data-theme]="theme" [attr.aria-label]="theme === 'light' ? 'Light theme' : 'Dark theme'"
                 class="rounded-xl bg-background p-6 text-foreground">
          <h2 class="mb-4 text-base font-semibold">{{ theme === 'light' ? 'Light' : 'Dark' }}</h2>
          ${body}
        </section>
      }
    </div>`;
}

const SWATCH_LIST = (list: string): string => `
  <ul class="grid grid-cols-1 gap-2 sm:grid-cols-2">
    @for (swatch of ${list}; track swatch.name) {
      <li class="flex items-center gap-3">
        <span class="size-8 shrink-0 rounded-lg border border-border {{ swatch.utility }}" [attr.data-token]="swatch.name"></span>
        <span class="flex min-w-0 flex-col">
          <code class="font-mono text-xs">{{ swatch.name }}</code>
          <span class="text-xs text-muted-foreground">{{ swatch.role }}</span>
        </span>
      </li>
    }
  </ul>`;

/** Reads the background color a swatch resolves to in a given theme section. */
function swatchColor(root: HTMLElement, theme: string, token: string): string {
  const swatch = root.querySelector<HTMLElement>(`[data-theme="${theme}"] [data-token="${token}"]`);
  if (!swatch) throw new Error(`Swatch ${token} missing in the ${theme} theme`);
  return getComputedStyle(swatch).backgroundColor;
}

/** Every primitive color of tokens.json, light and dark. */
export const Colors: Story = {
  render: () => ({
    props: { themes: THEMES, primitives: PRIMITIVES },
    template: inBothThemes(SWATCH_LIST('primitives')),
  }),
  play: async ({ canvasElement }) => {
    // Mockup styles/app.css: canvas #eceef1 in light, #08090b in dark.
    await expect(swatchColor(canvasElement, 'light', 'canvas')).toBe('rgb(236, 238, 241)');
    await expect(swatchColor(canvasElement, 'dark', 'canvas')).toBe('rgb(8, 9, 11)');
  },
};

/** The mockup's extension hues, absent from tokens.json. */
export const ExtensionHues: Story = {
  render: () => ({
    props: { themes: THEMES, extension: EXTENSION },
    template: inBothThemes(SWATCH_LIST('extension')),
  }),
  play: async ({ canvasElement }) => {
    // Mockup styles/app.css: cornaline #ea580c in light, #fb923c in dark.
    await expect(swatchColor(canvasElement, 'light', 'cornaline')).toBe('rgb(234, 88, 12)');
    await expect(swatchColor(canvasElement, 'dark', 'cornaline')).toBe('rgb(251, 146, 60)');
  },
};

/** The type styles of tokens.json over the recalibrated Tailwind text scale. */
export const Typography: Story = {
  render: () => ({
    props: { themes: THEMES },
    template: inBothThemes(`
      <div class="flex flex-col gap-3">
        <p class="text-2xl font-semibold tracking-tight">Sprint 14</p>
        <p class="text-base font-semibold">Subtasks</p>
        <p class="text-sm">Prepare the home page mockup before Thursday's review.</p>
        <p class="text-sm font-medium">Fix the task CSV export</p>
        <p class="text-xs text-muted-foreground">Due Nov 14 · 3 subtasks</p>
        <p class="font-mono text-xs">CAD-482</p>
      </div>`),
  }),
  play: async ({ canvas }) => {
    const body = canvas.getAllByText("Prepare the home page mockup before Thursday's review.")[0];
    await expect(body).toHaveStyle({ fontSize: '13px', lineHeight: '20px' });
  },
};

/** The four radii; nothing above `rounded-xl`. */
export const Radii: Story = {
  render: () => ({
    props: {
      themes: THEMES,
      radii: [
        { utility: 'rounded-sm', value: '3 px' },
        { utility: 'rounded-md', value: '4 px' },
        { utility: 'rounded-lg', value: '6 px' },
        { utility: 'rounded-xl', value: '8 px' },
      ],
    },
    template: inBothThemes(`
      <ul class="flex flex-wrap gap-4">
        @for (radius of radii; track radius.utility) {
          <li class="flex flex-col items-center gap-2">
            <span class="size-14 border border-line-strong bg-muted {{ radius.utility }}"></span>
            <code class="font-mono text-xs">{{ radius.utility }}</code>
            <span class="text-xs text-muted-foreground">{{ radius.value }}</span>
          </li>
        }
      </ul>`),
  }),
};

/** The five elevation levels, on the canvas they float over. */
export const Shadows: Story = {
  render: () => ({
    props: {
      themes: THEMES,
      levels: [
        { utility: 'shadow-xs', role: 'Slider thumb, switch knob' },
        { utility: 'shadow-sm', role: 'Tooltip' },
        { utility: 'shadow-md', role: 'Menus, Select, Popover' },
        { utility: 'shadow-lg', role: 'Toasts, lifted card' },
        { utility: 'shadow-xl', role: 'Dialog, command palette' },
      ],
    },
    template: inBothThemes(`
      <ul class="grid grid-cols-2 gap-6 rounded-lg bg-canvas p-6 sm:grid-cols-3">
        @for (level of levels; track level.utility) {
          <li class="flex flex-col gap-1 rounded-xl bg-popover p-4 {{ level.utility }}">
            <code class="font-mono text-xs">{{ level.utility }}</code>
            <span class="text-xs text-muted-foreground">{{ level.role }}</span>
          </li>
        }
      </ul>`),
  }),
};

/** Each entrance animation, replayed by remounting; all off under reduced motion. */
export const Motion: Story = {
  render: () => ({
    props: {
      themes: THEMES,
      animations: [
        { utility: 'animate-menu-in', role: 'Menus, Select, Popover · 300 ms' },
        { utility: 'animate-item-in', role: 'Menu and list items · 340 ms' },
        { utility: 'animate-pop-in', role: 'Dialog, palette, Tooltip · 260 ms' },
        { utility: 'animate-fade-in', role: 'Backdrops · 200 ms' },
        { utility: 'animate-row-in', role: 'Task moved to another group · 460 ms' },
        { utility: 'animate-skeleton', role: 'Skeleton pulse · 1.6 s' },
      ],
    },
    template: inBothThemes(`
      <ul class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        @for (animation of animations; track animation.utility) {
          <li class="flex flex-col gap-1 rounded-lg border border-border bg-popover p-3 shadow-md {{ animation.utility }}">
            <code class="font-mono text-xs">{{ animation.utility }}</code>
            <span class="text-xs text-muted-foreground">{{ animation.role }}</span>
          </li>
        }
      </ul>`),
  }),
};

/**
 * The reduced-motion choice the application stores as `data-reduced-motion` on the root (read by
 * `ɵprefersReducedMotion`) shortens CSS animations and transitions as the system setting does, and
 * turns a smooth scroll of the root back to an instant one.
 */
export const ReducedMotionAttribute: Story = {
  render: () => ({
    props: { themes: THEMES },
    template: inBothThemes(`
      <div class="flex gap-3">
        <div class="rounded-lg border bg-popover p-3 shadow-md animate-menu-in" data-motion="animation">
          <code class="font-mono text-xs">animate-menu-in</code>
        </div>
        <div class="rounded-lg border bg-popover p-3 transition-colors duration-200" data-motion="transition">
          <code class="font-mono text-xs">transition-colors</code>
        </div>
      </div>`),
  }),
  play: async ({ canvasElement }) => {
    const root = document.documentElement;
    const scroll = root.style.scrollBehavior;
    root.setAttribute('data-reduced-motion', '');
    // An application asking for smooth scrolling on the root, as `scroll-smooth` on `html` does.
    root.style.scrollBehavior = 'smooth';
    try {
      await expect(getComputedStyle(root).scrollBehavior).toBe('auto');
      for (const theme of THEMES) {
        const element = (motion: string): HTMLElement => {
          const found = canvasElement.querySelector<HTMLElement>(
            `[data-theme="${theme}"] [data-motion="${motion}"]`,
          );
          if (!found) throw new Error(`${motion} sample missing in the ${theme} theme`);
          return found;
        };
        // The global rule sets 0.01 ms, which computed styles report in seconds.
        await expect(
          parseFloat(getComputedStyle(element('animation')).animationDuration),
        ).toBeLessThan(0.001);
        await expect(
          parseFloat(getComputedStyle(element('transition')).transitionDuration),
        ).toBeLessThan(0.001);
      }
    } finally {
      root.removeAttribute('data-reduced-motion');
      root.style.scrollBehavior = scroll;
    }
  },
};

/** How far a panel's outer shadows reach past each edge of its border box, in pixels. */
interface ShadowReach {
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly left: number;
}

/** Splits a CSS list on the separator outside parentheses (`rgb(…)`, `calc(…)`). */
function splitOutside(value: string, separator: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (const char of value) {
    if (char === '(') depth++;
    if (char === ')') depth--;
    if (char === separator && depth === 0) {
      if (current.trim()) parts.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

/** The reach of the computed outer box-shadows: offset plus blur plus spread on each side. */
function shadowReach(panel: HTMLElement): ShadowReach {
  const reach = { top: 0, right: 0, bottom: 0, left: 0 };
  for (const shadow of splitOutside(getComputedStyle(panel).boxShadow, ',')) {
    if (shadow.includes('inset')) continue;
    const [x = 0, y = 0, blur = 0, spread = 0] = splitOutside(shadow, ' ')
      .filter((part) => /^-?[\d.]+px$/.test(part))
      .map(parseFloat);
    reach.top = Math.max(reach.top, blur + spread - y);
    reach.right = Math.max(reach.right, blur + spread + x);
    reach.bottom = Math.max(reach.bottom, blur + spread + y);
    reach.left = Math.max(reach.left, blur + spread - x);
  }
  return reach;
}

/**
 * The four insets of the panel's computed `inset()` clip-path in pixels (negative: outside the
 * border box). Percentages and `calc()` resolve through a positioned probe of the panel's size.
 */
function clipInsets(panel: HTMLElement): ShadowReach {
  const clip = getComputedStyle(panel).clipPath;
  const inner = /^inset\((.*)\)$/.exec(clip)?.[1];
  if (!inner) throw new Error(`Expected an inset() clip-path, got ${clip}`);
  const lengths = splitOutside(inner.split(' round ')[0], ' ');
  const [top, right = top, bottom = top, left = right] = lengths;
  const box = document.createElement('div');
  box.style.cssText = `position:fixed;visibility:hidden;width:${String(panel.offsetWidth)}px;height:${String(panel.offsetHeight)}px`;
  const probe = document.createElement('div');
  probe.style.position = 'absolute';
  box.append(probe);
  document.body.append(box);
  const resolve = (value: string, side: 'top' | 'left'): number => {
    probe.style[side] = value;
    return parseFloat(getComputedStyle(probe)[side]);
  };
  const insets = {
    top: resolve(top, 'top'),
    right: resolve(right, 'left'),
    bottom: resolve(bottom, 'top'),
    left: resolve(left, 'left'),
  };
  box.remove();
  return insets;
}

/** Replays the panel's CSS animation and freezes it at a fraction of its duration. */
function freezeAt(panel: HTMLElement, fraction: number): void {
  // The entrance may be over before the play function runs: restart it.
  panel.style.animation = 'none';
  panel.getBoundingClientRect();
  panel.style.animation = '';
  const animation = panel.getAnimations().at(0);
  if (!animation) throw new Error('The panel has no running animation');
  animation.pause();
  animation.currentTime = Number(animation.effect?.getComputedTiming().duration) * fraction;
}

/**
 * A menu panel (`shadow-md`, opened under its trigger's start corner as `ɵmenuFrom` gives it)
 * frozen during `animate-menu-in` and `animate-menu-out`: the reveal mask leaves the shadow
 * visible on the trigger side as it opens, and around the whole panel at the end, so the shadow
 * never appears at once when the clip is dropped.
 */
export const MenuRevealShadow: Story = {
  render: () => ({
    props: { themes: THEMES, from: 'inset(0 calc(100% - 16px) calc(100% - 16px) 0 round 10px)' },
    template: inBothThemes(`
      <div class="flex gap-12 pb-10">
        @for (utility of ['animate-menu-in', 'animate-menu-out']; track utility) {
          <div class="flex h-32 w-48 flex-col gap-1 rounded-lg border bg-popover p-3 text-popover-foreground shadow-md {{ utility }}"
               [style.--menu-from]="from" [attr.data-panel]="utility">
            <code class="font-mono text-xs">{{ utility }}</code>
          </div>
        }
      </div>`),
  }),
  play: async ({ canvasElement }) => {
    for (const theme of THEMES) {
      const panel = (utility: string): HTMLElement => {
        const element = canvasElement.querySelector<HTMLElement>(
          `[data-theme="${theme}"] [data-panel="${utility}"]`,
        );
        if (!element) throw new Error(`${utility} panel missing in the ${theme} theme`);
        return element;
      };

      const opening = panel('animate-menu-in');
      const reach = shadowReach(opening);
      // At rest the panel carries its full shadow and no clip.
      for (const animation of opening.getAnimations()) animation.finish();
      await expect(reach.bottom).toBeGreaterThan(0);
      await expect(getComputedStyle(opening).clipPath).toBe('none');

      // Under reduced motion the global rule of `@cadenway/tokens` shortens every animation to
      // 0.01 ms, so there is no frame to freeze: only the resting panel above applies.
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) continue;

      // 30 % into the entrance: the mask still grows away from the trigger corner, but the
      // shadow on the trigger side (top and start edges) is already drawn.
      freezeAt(opening, 0.3);
      const early = clipInsets(opening);
      await expect(early.top).toBeLessThanOrEqual(-reach.top);
      await expect(early.left).toBeLessThanOrEqual(-reach.left);
      // The last frame already shows the whole shadow, so dropping the clip changes nothing.
      freezeAt(opening, 0.999);
      const settled = clipInsets(opening);
      for (const side of ['top', 'right', 'bottom', 'left'] as const) {
        await expect(settled[side]).toBeLessThanOrEqual(-reach[side]);
      }

      // The exit starts from that open state: the shadow stays until the mask closes over it.
      const closing = panel('animate-menu-out');
      freezeAt(closing, 0.001);
      const leaving = clipInsets(closing);
      for (const side of ['top', 'right', 'bottom', 'left'] as const) {
        await expect(leaving[side]).toBeLessThanOrEqual(-reach[side]);
      }
    }
  },
};
