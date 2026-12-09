/**
 * Light build-time trimming for CSS and JS that is inlined into a page
 * (read with Vite's ?raw, which hands over the file untouched).
 *
 * Deliberately conservative: comments and runs of whitespace only. Our own
 * files contain no strings that hold comment markers, so nothing smarter is
 * needed, and nothing smarter can break a rule by being clever.
 */

export function inlineCss(css: string): string {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,>])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
}

export function inlineJs(js: string): string {
  return js
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
}
