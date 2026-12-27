/* Profile and settings page. */
import { cover } from '../components/art.js';
import { avatar } from '../components/avatar.js';
import { ic } from '../components/icons.js';
import { INT } from '../data/interests.js';
import { BUDGETS, FREQS, GROUP_SIZES, SOCIALS, WELL } from '../data/options.js';
import { ci } from '../services/city.js';
import { persona } from '../services/recommendations.js';
import { S } from '../state/store.js';
import { esc } from '../utils/dom.js';

export function profilePage() {
  const p = S.profile,
    c = ci();
  const lbl = (arr, k) => (arr.find(x => x[0] === k) || [])[1] || 'None';
  const conns = Object.values(S.connections).filter(v => v === 'connected').length;
  const [pn] = persona(p);
  return `
  <div class="page-head"><div><h1>Your profile</h1></div></div>
  <section class="card profile-hero">${cover(c.art)}
    <div class="profile-hero-body">${avatar('me', 'av-xl')}
      <div class="grow" style="padding-bottom:4px;min-width:200px"><h2 style="font-size:22px">${esc(p.name)}</h2><p class="muted small">${esc(p.study || 'Exchange student')} · ${p.homeUni ? esc(p.homeUni) + ' → ' : ''}${esc(c.host)}</p>
        <div class="row-wrap mt-8"><span class="tag tag-blue">${ic('pin', 12)} ${esc(p.city)}, ${esc(p.country || c.country)}</span><span class="tag tag-green">${pn}</span></div></div>
      <div class="row-wrap"><button class="btn btn-ghost" data-a="share-profile">${ic('share', 15)} Share</button><button class="btn btn-primary" data-a="edit-profile">${ic('edit', 15)} Edit profile</button></div>
    </div>
    ${p.bio ? `<p class="muted" style="padding:0 24px 22px;max-width:760px">${esc(p.bio)}</p>` : ''}
  </section>
  <div class="kpis mt-16">${[
    ['Activities joined', S.joined.length],
    ['Connections', conns],
    ['Groups', S.groups.length + S.travelGroups.length],
    ['Mood check-ins', Object.keys(S.moods).length],
  ]
    .map(([l, v]) => `<div class="card kpi"><span>${l}</span><b class="mt-4">${v}</b></div>`)
    .join('')}</div>
  <div class="grid g2 mt-24 profile-panels">
    <div class="card pad-lg"><div class="card-head"><h2>${ic('sliders', 17)} Your Erasmus preferences</h2><button class="btn btn-sm btn-soft" data-a="onboard">${ic('edit', 14)} Edit preferences</button></div>
      <div class="sum-row"><span class="k">Destination</span><span class="row" style="gap:8px"><b>${esc(p.city)}</b><button class="link-btn" data-a="city">Change</button></span></div>
      <div class="sum-row"><span class="k">Interests</span><div class="row-wrap">${p.interests.map(i => `<span class="tag tag-${INT[i].c}">${ic(INT[i].icon, 12)} ${INT[i].label}</span>`).join('')}</div></div>
      <div class="sum-row"><span class="k">Monthly budget</span><span>${lbl(BUDGETS, p.budget)}</span></div>
      <div class="sum-row"><span class="k">Travel frequency</span><span>${lbl(FREQS, p.freq)}</span></div>
      <div class="sum-row"><span class="k">Group size</span><span>${lbl(GROUP_SIZES, p.group)}</span></div>
      <div class="sum-row"><span class="k">Meeting people</span><span>${p.social.map(x => lbl(SOCIALS, x)).join(', ')}</span></div>
      <div class="sum-row"><span class="k">Well-being focus</span><span>${p.wellbeing.map(x => lbl(WELL, x)).join(', ') || 'None'}</span></div>
      <p class="xs subtle mt-8">${ic('info', 12)} These answers personalise Dashboard, Discover, Travel Planner and Community.</p>
    </div>
    <div class="stack">
      <div class="card pad-lg"><div class="card-head"><h2>${ic('sliders', 17)} Settings</h2></div>
        <div class="setting"><span class="si">${ic('palette', 18)}</span><div class="grow"><b>Appearance</b><div class="xs subtle">Light, dark or follow your system</div></div><select class="select" aria-label="Appearance" data-in="theme" style="width:auto;height:36px">${[
          ['system', 'System'],
          ['light', 'Light'],
          ['dark', 'Dark'],
        ]
          .map(o => `<option value="${o[0]}" ${S.settings.theme === o[0] ? 'selected' : ''}>${o[1]}</option>`)
          .join('')}</select></div>
        <div class="setting"><span class="si">${ic('bell', 18)}</span><div class="grow"><b>In-app notifications</b><div class="xs subtle">Invites, reminders and connection updates</div></div><label class="switch"><input type="checkbox" aria-label="In-app notifications" data-set="notifs" ${S.settings.notifs ? 'checked' : ''}><span></span></label></div>
        <div class="setting"><span class="si">${ic('eye', 18)}</span><div class="grow"><b>Show me in Discover people</b><div class="xs subtle">Other students can find and connect with you</div></div><label class="switch"><input type="checkbox" aria-label="Show me in Discover people" data-set="showProfile" ${S.settings.showProfile ? 'checked' : ''}><span></span></label></div>
        <div class="setting"><span class="si">${ic('heart', 18)}</span><div class="grow"><b>Daily well-being check-ins</b><div class="xs subtle">Optional prompt on your dashboard</div></div><label class="switch"><input type="checkbox" aria-label="Daily well-being check-ins" data-set="checkins" ${p.checkins ? 'checked' : ''}><span></span></label></div>
        <div class="setting"><span class="si">${ic('lock', 18)}</span><div class="grow"><b>Mood data is private</b><div class="xs subtle">Always on, never shared with other students</div></div><label class="switch" title="Always private"><input type="checkbox" aria-label="Mood data is private" checked disabled><span></span></label></div>
      </div>
      <div class="card pad-lg"><h3 style="margin-bottom:6px">${ic('shield', 17)} Data & privacy</h3>
        <p class="small muted">This prototype stores everything locally in your browser. The only request it makes is for the current weather: it sends the coordinates of your Erasmus city to Open-Meteo, never your data.</p>
        <div class="row-wrap mt-12"><button class="btn btn-ghost" data-a="credits">Photo credits</button><button class="btn btn-ghost" data-a="export">${ic('copy', 15)} Export my data</button><button class="btn btn-danger" data-a="reset">${ic('refresh', 15)} Reset demo</button></div>
      </div>
    </div>
  </div>`;
}
