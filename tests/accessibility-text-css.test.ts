import assert from 'node:assert/strict';
import test from 'node:test';
import { accessibilityPixelTextCss } from '../lib/accessibility-text-css.ts';

test('text enlargement: rem sizes are not multiplied a second time', () => {
  const css = accessibilityPixelTextCss();
  assert.equal(css.includes('rem'), false);
  assert.equal(css.includes('text-sm'), false);
  assert.ok(css.includes('font-size: calc(14px * var(--a11y-text-scale))'));
});

test('text enlargement: fixed pixel utilities retain their responsive boundary', () => {
  const css = accessibilityPixelTextCss();
  const desktop = css.indexOf('@media (min-width: 1024px)');
  assert.ok(desktop > 0);
  assert.ok(css.indexOf('.lg\\:text-\\[14px\\]') > desktop);
  assert.ok(css.includes(':not(#a11y-widget-root *)'));
});
