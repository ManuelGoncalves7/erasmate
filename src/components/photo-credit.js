/* Photo credits, which Creative Commons licenses ask for. */
import { PHOTO_CREDITS } from '../data/photo-credits.js';
import { esc } from '../utils/dom.js';

export function photoCredit(art) {
  const credit = PHOTO_CREDITS[art];
  if (!credit) return '';
  const [author, license, page] = credit;
  return `Photo: <a href="${esc(page)}" target="_blank" rel="noopener">${esc(author)}, ${esc(license)}</a>`;
}
