/* Welcome screen: the first onboarding step. */
import { photoUrl } from '../components/art.js';
import { ic } from '../components/icons.js';
import { esc } from '../utils/dom.js';

function tile(cls, photo, caption, color) {
  return (
    `<div class="welcome-tile ${cls}" style="background:${color}">` +
    `<img src="${photoUrl(photo)}" alt="" onerror="this.remove()">` +
    `<span class="cap">${caption}</span></div>`
  );
}

export function welcomeHtml(d) {
  return `<div class="welcome">
      <div class="welcome-text">
        <div class="eyebrow">${ic('sparkles', 14)} Welcome to ERASMATE</div>
        <h1>Your Erasmus starts here.</h1>
        <p class="lead">Find trips, plans and people in your new city, and look after yourself along the way. Setup takes about a minute.</p>
        <ul class="welcome-points">
          <li><span class="oi tag-blue">${ic('plane', 18)}</span><span><b>Plan and discover</b> trips and activities for your budget</span></li>
          <li><span class="oi tag-green">${ic('users', 18)}</span><span><b>Meet your people</b> through groups, teams and travel buddies</span></li>
          <li><span class="oi tag-lav">${ic('heart', 18)}</span><span><b>Feel good abroad</b> with private check-ins and support</span></li>
        </ul>
        <div class="field welcome-name"><label for="obName">What should we call you?</label><input class="input" id="obName" data-ob="name" value="${esc(d.name)}" placeholder="Your first name" autocomplete="given-name"></div>
      </div>
      <div class="welcome-collage" aria-hidden="true">
        ${tile('welcome-t1', 'city-prague', 'Prague', '#3B5C8C')}
        ${tile('welcome-t2', 'food', 'International dinner', '#6B4E3D')}
        ${tile('welcome-t3', 'football', 'Football', '#3F6B4A')}
        ${tile('welcome-t4', 'lake', 'Lake Bled', '#2E5E6E')}
      </div>
    </div>`;
}
