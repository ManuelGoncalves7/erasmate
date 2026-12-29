/* Profile and settings page: who the student is, their answers and the settings, as plain rows. */
import { cover } from '../components/art.js';
import { avatar } from '../components/avatar.js';
import { INT } from '../data/interests.js';
import { BUDGETS, FREQS, GROUP_SIZES, SOCIALS, WELL } from '../data/options.js';
import { ci } from '../services/city.js';
import { S } from '../state/store.js';
import { esc } from '../utils/dom.js';

const label = (options, key) => options.find(o => o[0] === key)?.[1] || 'No answer';
const labels = (options, keys) => keys.map(k => label(options, k)).join(', ') || 'No answer';
const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/* The student's answers. The last step of the questionnaire shows the same list. */
export const answers = p => [
  ['Interests', p.interests.map(i => INT[i].label).join(', ')],
  ['Budget', label(BUDGETS, p.budget)],
  ['Travels', label(FREQS, p.freq)],
  ['Group size', label(GROUP_SIZES, p.group)],
  ['Meets people', labels(SOCIALS, p.social)],
  ['What matters', labels(WELL, p.wellbeing)],
];

export const answerList = p =>
  `<dl class="answers">${answers(p)
    .map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`)
    .join('')}</dl>`;

const setting = (name, text, control) =>
  `<div class="setting"><div class="grow"><b>${name}</b><p class="small muted">${text}</p></div>${control}</div>`;

const toggle = (name, key, on) =>
  `<label class="switch"><input type="checkbox" aria-label="${name}" data-set="${key}" ${on ? 'checked' : ''}><span></span></label>`;

export function profilePage() {
  const p = S.profile,
    c = ci();
  const connections = Object.values(S.connections).filter(v => v === 'connected').length;
  const theme = [
    ['system', 'System'],
    ['light', 'Light'],
    ['dark', 'Dark'],
  ].map(([v, text]) => `<option value="${v}" ${S.settings.theme === v ? 'selected' : ''}>${text}</option>`);
  return `<section class="profile-top">${cover(c.art)}
    <div class="profile-who">${avatar('me', 'av-xl')}
      <div class="grow"><h1>${esc(p.name)}</h1>
        <p class="muted">${esc(p.study || 'Exchange student')} at ${esc(c.host)}${p.homeUni ? `. From ${esc(p.homeUni)}` : ''}</p>
        <p class="small muted">${count(S.joined.length, 'activity', 'activities')}, ${count(connections, 'connection', 'connections')} and ${count(S.groups.length + S.travelGroups.length, 'group', 'groups')}</p></div>
      <div class="row-wrap"><button type="button" class="btn btn-primary" data-a="edit-profile">Edit profile</button><button type="button" class="btn btn-ghost" data-a="share-profile">Share</button></div>
    </div>
    ${p.bio ? `<p class="profile-bio">${esc(p.bio)}</p>` : ''}
  </section>
  <div class="profile-panels">
    <section><div class="section-title"><h2>Your answers</h2><button type="button" class="link-btn" data-a="onboard">Change answers</button></div>
      <p class="small muted">We use them to choose activities, places, people and trips.</p>
      <dl class="answers"><div><dt>City</dt><dd>${esc(p.city)}, ${esc(p.country || c.country)} <button type="button" class="text-link" data-a="city">Change city</button></dd></div></dl>
      ${answerList(p)}
    </section>
    <section><div class="section-title"><h2>Settings</h2></div>
      ${setting('Appearance', 'Light, dark or the same as your device', `<select class="select" aria-label="Appearance" data-in="theme">${theme.join('')}</select>`)}
      ${setting('Notifications in the app', 'Invites, reminders and new connections', toggle('Notifications in the app', 'notifs', S.settings.notifs))}
      ${setting('Show me to other students', 'They can find you and connect with you', toggle('Show me to other students', 'showProfile', S.settings.showProfile))}
      ${setting('Daily mood question', 'On your dashboard. You can always skip it', toggle('Daily mood question', 'checkins', p.checkins))}
      <div class="section-title"><h2>Your data</h2></div>
      <p class="muted">Everything stays in this browser, and your mood is never shown to other students. The app only asks Open-Meteo for the weather, with the location of your city.</p>
      <div class="row-wrap mt-12"><button type="button" class="btn btn-ghost" data-a="export">Export my data</button><button type="button" class="btn btn-ghost" data-a="credits">Photo credits</button><button type="button" class="btn btn-danger" data-a="reset">Reset demo</button></div>
    </section>
  </div>`;
}
