/**
 * Type CwToggleGroupType
 *
 * @description
 * Whether one item at most is on (`single`, a radio group) or each item flips alone (`multiple`).
 *
 * @type {'single' | 'multiple'}
 */
export type CwToggleGroupType = 'single' | 'multiple';

/**
 * Type CwToggleGroupVariant
 *
 * @description
 * Look of the items: `default` without border, selected grey (`bg-selected`); `outline` with the
 * `input` border, selected with the `selected` veil and a `line-control` border, its icon
 * `text-primary`; `swatch`
 * 32 px circles ringed in violet when chosen (`ring-primary/60`), for colors, always spaced and
 * wrapping (8 px), whatever `size` and `spacing`; `segmented` the compact value switch of the mockup
 * (`App.dc.html`, the Gantt time scale): a 28 px track (`bg-muted`, bordered in dark)
 * holding 24 px `text-xs` items, the chosen one a raised `bg-background` pill (`bg-secondary` in
 * dark). Its look is fixed, whatever `size`, `spacing` and `orientation`; `tile` the choice tiles of
 * the mockup (`Vitrine.dc.html`, the text size of the accessibility settings): `rounded-xl`
 * tiles stacking their content (a sample over a label), bordered `line` on the background, chosen
 * ones `border-primary` ringed in violet over a `primary/6` fill, 76 px high at least (a long label
 * wraps), in equal columns of 88 px at least, 8 px apart, that fill the group's width and wrap onto
 * more rows when it is narrow. Its look is fixed, whatever `size` and `spacing`.
 *
 * @type {'default' | 'outline' | 'swatch' | 'segmented' | 'tile'}
 */
export type CwToggleGroupVariant = 'default' | 'outline' | 'swatch' | 'segmented' | 'tile';

/**
 * Type CwToggleGroupSize
 *
 * @description
 * Height of every item (28, 32 or 36 px), aligned on the buttons of the same row. `xs` is a 28 px
 * chip with 12 px text, 14 px icons and a 6 px gap (mockup `App.dc.html`, the activity type chips).
 *
 * @type {'xs' | 'sm' | 'default' | 'lg'}
 */
export type CwToggleGroupSize = 'xs' | 'sm' | 'default' | 'lg';

/**
 * Type CwToggleGroupOrientation
 *
 * @description
 * Direction of the group and of its arrow keys.
 *
 * @type {'horizontal' | 'vertical'}
 */
export type CwToggleGroupOrientation = 'horizontal' | 'vertical';

/**
 * Type CwToggleGroupValue
 *
 * @description
 * Value of a toggle group: the value of the item that is on, or `null` (`single`); the values of the
 * items that are on, in click order (`multiple`).
 *
 * @type {string | null | readonly string[]}
 */
export type CwToggleGroupValue = string | null | readonly string[];
