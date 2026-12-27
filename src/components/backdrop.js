/* The photo behind the questionnaire. It stays on the page while the questions change, so a new photo can
   fade in over the old one. */
import { photoCredit } from './photo-credit.js';
import { KEEP_IN_PLACE } from '../data/backgrounds.js';
import { $ } from '../utils/dom.js';

const PHONE = '(max-width: 860px)';
const url = name => {
  const size = window.matchMedia?.(PHONE).matches ? '-phone' : '';
  return `${import.meta.env.BASE_URL}images/bg-${name}${size}.webp`;
};

let wanted = null;

/* Downloads a photo before it is needed, for example when the pointer is over an answer. */
export function preloadBackdrop(name) {
  if (name) new Image().src = url(name);
}

/* Shows a photo. caption is the name of the city, or nothing. */
export function showBackdrop(name, caption = '') {
  const box = $('#backdrop');
  if (!box) return;
  $('#backdropCaption').innerHTML =
    (caption && `<b>${caption}</b> `) + (photoCredit('bg-' + name) || 'Photo: Unsplash');
  if (box.dataset.photo === name) return;
  box.dataset.photo = wanted = name;
  const photo = new Image();
  photo.alt = '';
  photo.classList.toggle('in-place', KEEP_IN_PLACE.has(name));
  photo.onload = () => {
    // With quick clicks only the last photo appears
    if (wanted !== name || !box.isConnected) return;
    const old = [...box.children];
    photo.addEventListener('animationend', () => old.forEach(x => x.remove()), { once: true });
    box.append(photo);
  };
  photo.src = url(name);
}
