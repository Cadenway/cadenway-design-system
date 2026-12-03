import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { verifyAngularArchitecture } from '@cadenway/angular-testing/architecture';
import ts from 'typescript';

const rootUrl = new URL('../../', import.meta.url);
const rootDir = fileURLToPath(rootUrl);
const markdownEntry = 'packages/ui/components/markdown/public-api.ts';

function markdownCompatibilityLines() {
  const source = ts.createSourceFile(
    markdownEntry,
    readFileSync(new URL(markdownEntry, rootUrl), 'utf8'),
    ts.ScriptTarget.Latest,
  );
  const declarations = source.statements.map((statement) => {
    assert.ok(ts.isExportDeclaration(statement));
    assert.ok(statement.moduleSpecifier && ts.isStringLiteral(statement.moduleSpecifier));
    assert.ok(statement.exportClause && ts.isNamedExports(statement.exportClause));
    return {
      from: statement.moduleSpecifier.text,
      typeOnly: statement.isTypeOnly,
      symbols: statement.exportClause.elements.map(({ name, propertyName, isTypeOnly }) => {
        assert.equal(propertyName, undefined);
        assert.equal(isTypeOnly, false);
        return name.text;
      }),
    };
  });
  assert.deepEqual(declarations, [
    { from: './markdown.component', typeOnly: false, symbols: ['CwMarkdown'] },
    { from: './markdown.marked', typeOnly: false, symbols: ['ɵcreateMarked'] },
    { from: '@cadenway/ui/core', typeOnly: false, symbols: ['ɵwriteMention'] },
    { from: '@cadenway/ui/core', typeOnly: true, symbols: ['ɵMentionToken', 'ɵUnderlineToken'] },
    { from: './markdown.constants', typeOnly: false, symbols: ['CW_MARKDOWN_LABELS'] },
    { from: './markdown.providers', typeOnly: false, symbols: ['provideCwMarkdownLabels'] },
    {
      from: './markdown.types',
      typeOnly: true,
      symbols: ['CwMarkdownLabels', 'CwMarkdownTaskToggle'],
    },
  ]);
  return new Set(
    source.statements
      .slice(1)
      .map(
        (statement) => source.getLineAndCharacterOfPosition(statement.getStart(source)).line + 1,
      ),
  );
}

test('UI entry points and test layout respect the library architecture', () => {
  const compatibilityLines = markdownCompatibilityLines();
  assert.deepEqual(
    verifyAngularArchitecture({
      rootDir,
      tsconfig: 'packages/ui/tsconfig.lib.json',
      profile: 'library',
      roots: ['packages/ui', 'apps/storybook/src'],
      exceptions: [
        {
          file: 'packages/ui/tests/forms-ng-model.spec.ts',
          rule: 'spec-colocation',
          reason: 'The compatibility suite checks the forms integration of multiple UI bricks.',
        },
      ],
    }).filter(
      ({ file, rule, line }) =>
        !(
          file === markdownEntry &&
          rule === 'private-library-symbol' &&
          compatibilityLines.has(line)
        ),
    ),
    [],
  );
});

test('Icons respect the library architecture', () => {
  assert.deepEqual(
    verifyAngularArchitecture({
      rootDir,
      tsconfig: 'packages/icons/tsconfig.lib.json',
      profile: 'library',
      roots: ['packages/icons'],
    }),
    [],
  );
});

const componentsDir = join(rootDir, 'packages/ui/components');
// The menu brick has its own important-modifier workaround and is outside this check for now.
const iconToneExemptBricks = new Set(['menu']);
const textColorClass =
  /(?<![\w[\]-])text-(?!(?:xs|sm|base|lg|xl|\d+xl|left|center|right|start|end|wrap|nowrap|balance|pretty|ellipsis|clip)(?![\w-]))[a-z][\w-]*(?![\w/!-])/;

function sourceFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(?:html|ts)$/.test(entry.name) && !/\.spec\.ts$/.test(entry.name) ? [path] : [];
  });
}

test('No text color class sits on an ng-icon: its own color rule outranks it', () => {
  // `ng-icon` declares `color` in its own cascade layer, which beats the `text-*` utilities; the
  // icon takes its color from `--ng-icon__color` (or from a wrapper, through `currentColor`).
  const offenders = [];
  for (const file of sourceFiles(componentsDir)) {
    const brick = relative(componentsDir, file).split(/[\\/]/)[0];
    if (iconToneExemptBricks.has(brick)) continue;
    const source = readFileSync(file, 'utf8');
    const tags = source.match(/<ng-icon\b(?:"[^"]*"|'[^']*'|[^>"'])*>/g) ?? [];
    const selectors = source.match(/\S*\[&[>_ ]ng-icon\]:\S+/g) ?? [];
    for (const candidate of [...tags, ...selectors]) {
      if (textColorClass.test(candidate.replace(/\[--[\w-]+:[^\]]*\]/g, ''))) {
        offenders.push(
          `${relative(rootDir, file)}: ${candidate.replace(/\s+/g, ' ').slice(0, 120)}`,
        );
      }
    }
  }
  assert.deepEqual(offenders, []);
});
