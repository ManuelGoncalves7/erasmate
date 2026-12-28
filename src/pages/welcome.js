/* Welcome screen: the first thing a student sees. One photo, one sentence and one question. */
import { photoCredit } from '../components/photo-credit.js';
import { esc } from '../utils/dom.js';

const IMAGES = import.meta.env.BASE_URL + 'images/';

export function welcomeHtml(d) {
  return `<div class="welcome">
    <picture>
      <source media="(max-width: 760px)" srcset="${IMAGES}welcome-phone.webp">
      <img class="welcome-photo" src="${IMAGES}welcome.webp" alt="" fetchpriority="high">
    </picture>
    <div class="welcome-text">
      <h1><span>Your Erasmus goes by fast.</span> <span>Don’t miss a weekend.</span></h1>
      <p class="lead">Find trips, plans and people in your new city.</p>
      <div class="welcome-start">
        <label for="obName">What’s your name?</label>
        <input class="input" id="obName" data-ob="name" value="${esc(d.name)}" autocomplete="given-name" maxlength="30" aria-describedby="obHint">
        <button type="button" class="btn btn-lg" data-a="ob-next">Let’s go</button>
        <p id="obHint" role="alert"></p>
      </div>
    </div>
    <p class="welcome-place photo-credit">Florence. ${photoCredit('place-pfl3')}</p>
  </div>`;
}
