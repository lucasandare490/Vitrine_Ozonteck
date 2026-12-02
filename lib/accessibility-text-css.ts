/** rem-based text already follows the root text scale. Only fixed pixel
 * utilities need an override, within their original responsive breakpoint. */
export function accessibilityPixelTextCss() {
  const sizes = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 22, 24];
  const breakpoints: [string, number][] = [['', 0], ['sm', 640], ['md', 768], ['lg', 1024], ['xl', 1280], ['2xl', 1536]];
  return breakpoints.map(([prefix, width]) => {
    const rules = sizes.map(size => `.a11y-text-resize .${prefix ? `${prefix}\\:` : ''}text-\\[${size}px\\]:not(#a11y-widget-root *) { font-size: calc(${size}px * var(--a11y-text-scale)) !important; }`).join('\n');
    return width ? `@media (min-width: ${width}px) {\n${rules}\n}` : rules;
  }).join('\n');
}
