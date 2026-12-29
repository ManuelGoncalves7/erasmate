import { beforeAll, describe, expect, it, vi } from 'vitest';

const $ = s => document.querySelector(s);
const click = s => $(s).click();
const type = (s, value) => {
  $(s).value = value;
  $(s).dispatchEvent(new Event('input', { bubbles: true }));
};
const openPage = async name => {
  location.hash = '#/' + name;
  await vi.waitFor(() => expect($('.nav-item.active').dataset.to).toBe(name));
};

// The tests run in order and follow one student using the app.
describe('using the app', () => {
  beforeAll(async () => {
    window.scrollTo = () => {};
    Element.prototype.scrollIntoView = () => {};
    document.body.innerHTML = '<div id="app"></div><div id="toasts"></div>';
    await import('../src/main.js');
  });

  it('asks for a name before continuing', () => {
    expect($('#obName').value).toBe('');
    click('[data-a="ob-next"]');
    expect($('#obName')).not.toBeNull();
    expect($('#obHint').textContent).toContain('first name');
    expect(document.activeElement).toBe($('#obName'));

    type('#obName', 'Ana <b>');
    click('[data-a="ob-next"]');
    expect($('#obName')).toBeNull();
  });

  it('offers every host city and finds them by name or country', () => {
    const visible = () =>
      [...document.querySelectorAll('[data-city]')].filter(c => !c.hidden).map(c => c.dataset.v);
    expect(visible()).toHaveLength(22);
    type('[data-in="city-q"]', 'ITALY');
    expect(visible()).toEqual(['Florence', 'Milan', 'Rome', 'Trieste', 'Venice']);
    type('[data-in="city-q"]', 'nowhere');
    expect(visible()).toEqual([]);
    expect($('#cityNone').hidden).toBe(false);
    type('[data-in="city-q"]', '');
    expect(visible()).toHaveLength(22);
  });

  it('changes the photo with every answer and keeps the search', () => {
    const photo = () => $('#backdrop').dataset.photo;
    type('[data-in="city-q"]', 'ital');
    click('[data-a="ob-city"][data-v="Rome"]');
    expect(photo()).toBe('rome');
    expect($('#backdropCaption').textContent).toContain('Rome');
    expect($('[data-in="city-q"]').value).toBe('ital');
    expect($('[data-v="Paris"]').hidden).toBe(true);
    click('[data-a="ob-city"][data-v="Venice"]');
    expect(photo()).toBe('venice');
    click('[data-a="ob-next"]');
    click('[data-f="interests"][data-v="nature"]');
    expect(photo()).toBe('hiking');
    click('[data-a="ob-next"]');
    click('[data-f="group"][data-v="large"]');
    expect(photo()).toBe('festival');
    click('[data-a="ob-back"]');
    click('[data-f="interests"][data-v="nature"]');
    click('[data-a="ob-back"]');
    expect(photo()).toBe('venice');
  });

  it('finishes onboarding and shows the dashboard', () => {
    click('[data-a="ob-city"][data-v="Prague"]');
    for (let i = 0; i < 5; i++) click('[data-a="ob-next"]');
    click('[data-a="ob-finish"]');
    expect($('#onb')).toBeNull();
    expect($('.hello h1').textContent).toContain('Ana <b>');
    expect($('.city-chip').textContent).toContain('Prague');
  });

  it('opens every page', async () => {
    for (const p of ['discover', 'planner', 'community', 'wellbeing', 'myerasmus', 'profile', 'dashboard']) {
      await openPage(p);
      expect($('#view').textContent.length).toBeGreaterThan(200);
      expect($('#view').innerHTML).not.toMatch(/undefined|NaN|\[object/);
    }
  });

  it('creates an activity and shows it safely', async () => {
    await openPage('discover');
    click('[data-a="create"]');
    type('[data-form="create"] [name="title"]', 'Chess <script>');
    type('[data-form="create"] [name="loc"]', 'Library');
    $('[data-form="create"] [type="submit"]').click();
    await openPage('community');
    expect($('#view').textContent).toContain('Chess <script>');
    expect($('#view script')).toBeNull();
  });

  it('keeps the dashboard short and free of dashes', async () => {
    await openPage('dashboard');
    const text = $('#view').textContent;
    expect(text).not.toMatch(/[—–]/);
    expect(document.querySelectorAll('#view section')).toHaveLength(7);
    expect($('.trip-idea ul').children.length).toBeGreaterThan(0);
    expect(document.querySelectorAll('.event-row').length).toBeGreaterThan(0);
    expect(document.querySelectorAll('.place-tile')).toHaveLength(4);
    expect(document.querySelectorAll('.suggestion').length).toBeLessThanOrEqual(4);
  });

  it('shows real events with a link and no invented participants', async () => {
    await openPage('discover');
    click('[data-a="disc-tab"][data-v="events"]');
    click('#view [data-a="open"]');
    expect($('.modal a[target="_blank"]').href).toMatch(/^https:/);
    expect($('.modal').textContent).not.toContain('Participants');
    click('.modal [data-a="close"]');
  });

  it('plans a trip at once, and again when an option changes', async () => {
    await openPage('planner');
    expect($('.itinerary').textContent).toContain('Return journey');
    const choose = (field, value) => {
      $(`[data-in="plan-${field}"]`).value = value;
      $(`[data-in="plan-${field}"]`).dispatchEvent(new Event('change', { bubbles: true }));
    };
    choose('dest', 'Vienna');
    choose('dur', 'short');
    choose('budget', 'flex');
    expect($('.trip h2').textContent).toBe('3 days in Vienna');
    expect(document.querySelectorAll('.it-day')).toHaveLength(3);
    expect($('#planOut a[target="_blank"]').href).toMatch(/^https:/);
    click('[data-a="save-trip"]');
    expect($('.saved-trips').textContent).toContain('3 days in Vienna');
    choose('dest', 'Other');
    expect(document.activeElement.id).toBe('planOther');
    choose('dest', 'Vienna');
  });

  it('answers the check-in and always shows how to get help', async () => {
    await openPage('wellbeing');
    click('[data-a="mood"][data-v="low"]');
    expect($('.wb-answer').textContent).toContain('someone to talk to');
    expect($('#support a[href="tel:112"]')).not.toBeNull();
    expect($('#support').textContent).toContain('does not replace professional help');
    click('[data-a="mood"][data-v="great"]');
    expect($('.wb-answer').textContent).not.toContain('someone to talk to');
  });

  it('joins a trip group from a post and lists it beside the feed', async () => {
    await openPage('community');
    click('#post-po2 [data-a="post-act"]');
    if ($('.modal')) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await openPage('dashboard');
    await openPage('community');
    expect($('#post-po2 [data-a="post-act"]').textContent).toContain('You joined');
    expect($('.feed aside').textContent).toContain('Vienna');
  });

  it('puts seven days first in My Erasmus and does not repeat the list', async () => {
    await openPage('myerasmus');
    expect(document.querySelectorAll('.cal-day')).toHaveLength(7);
    expect($('.cal-day').classList).toContain('today');
    expect($('#view .kpis')).toBeNull();
    click('[data-a="my-view"][data-v="list"]');
    expect($('.cal')).toBeNull();
    expect($('[data-a="my-tab"][data-v="upcoming"]')).toBeNull();
    click('[data-a="my-view"][data-v="week"]');
    expect($('[data-a="my-tab"][data-v="upcoming"]')).not.toBeNull();
  });

  it('keeps the keyboard focus after a click redraws the page', async () => {
    await openPage('discover');
    const tab = '[data-a="disc-tab"][data-v="places"]';
    $(tab).focus();
    click(tab);
    expect(document.activeElement).toBe($(tab));
    click('[data-a="disc-tab"][data-v="activities"]');
  });

  it('moves the focus into a dialog and back to where it was', () => {
    const card = '#view [data-a="open"]';
    $(card).focus();
    click(card);
    expect($('.modal').contains(document.activeElement)).toBe(true);
    expect($('#app').hasAttribute('inert')).toBe(true);
    expect($('#' + $('.modal').getAttribute('aria-labelledby')).textContent).not.toBe('');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect($('.modal')).toBeNull();
    expect($('#app').hasAttribute('inert')).toBe(false);
    expect(document.activeElement).toBe($(card));
  });

  it('remembers everything after a reload', () => {
    const saved = JSON.parse(localStorage.getItem('erasmate.v1'));
    expect(saved.profile).toMatchObject({ name: 'Ana <b>', city: 'Prague' });
    expect(saved.custom[0].title).toBe('Chess <script>');
  });

  it('has a handler for every action on the pages', async () => {
    const { A } = await import('../src/actions/index.js');
    for (const p of ['dashboard', 'discover', 'planner', 'community', 'wellbeing', 'myerasmus', 'profile']) {
      await openPage(p);
      for (const el of document.querySelectorAll('[data-a]')) expect(A).toHaveProperty([el.dataset.a]);
    }
  });

  it('exposes My Erasmus in mobile topbar navigation with aria-current sync', async () => {
    const mobileCal = $('#topbar .mobile-cal[data-a="nav"][data-to="myerasmus"]');
    expect(mobileCal).not.toBeNull();
    expect($('#nav').contains(mobileCal)).toBe(false);
    expect(mobileCal.getAttribute('aria-label')).toBe('My Erasmus');

    await openPage('myerasmus');
    expect(mobileCal.classList.contains('active')).toBe(true);
    expect(mobileCal.getAttribute('aria-current')).toBe('page');
    expect($('#bnav [aria-current="page"]')).toBeNull();

    await openPage('discover');
    expect(mobileCal.classList.contains('active')).toBe(false);
    expect(mobileCal.getAttribute('aria-current')).toBeNull();
    expect($('#bnav [data-to="discover"]').getAttribute('aria-current')).toBe('page');
  });

  it('keeps explicit accessible labels on collapsed sidebar and mobile chrome', async () => {
    await openPage('dashboard');
    expect($('.side-prefs').getAttribute('aria-label')).toBe('Change my answers');
    expect($('.side-prefs').getAttribute('title')).toBe('Change my answers');
    expect($('.city-chip').getAttribute('aria-label')).toMatch(/^Change destination: Prague, /);

    const navItems = [...document.querySelectorAll('#nav .nav-item')];
    expect(navItems.length).toBeGreaterThan(0);
    for (const item of navItems) {
      expect(item.getAttribute('aria-label')).toBeTruthy();
      expect(item.getAttribute('title')).toBeTruthy();
    }
    const communityItem = $('#nav .nav-item[data-to="community"]');
    const badge = communityItem.querySelector('.count');
    if (badge) {
      expect(communityItem.getAttribute('aria-label')).toBe(`Community, ${badge.textContent} unread`);
    }
  });

  it('uses semantic dialog, fieldsets, radio/pressed roles and progressbar in onboarding', () => {
    click('.side-prefs');
    expect($('#onb').getAttribute('role')).toBe('dialog');
    expect($('#onb').getAttribute('aria-modal')).toBe('true');

    // Step 1: single-select city radiogroup + progressbar
    const bar = $('.onb-steps');
    expect(bar.getAttribute('role')).toBe('progressbar');
    expect(bar.getAttribute('aria-valuemin')).toBe('1');
    expect(bar.getAttribute('aria-valuemax')).toBe('5');
    expect(bar.getAttribute('aria-valuenow')).toBe('1');
    expect(bar.querySelectorAll('i')).toHaveLength(0);
    expect($('#onb fieldset.choice-group legend.sr-only')).not.toBeNull();
    expect($('#onb .city-grid').getAttribute('role')).toBe('radiogroup');
    expect($('#onb [data-a="ob-city"][data-v="Prague"]').getAttribute('role')).toBe('radio');
    expect($('#onb [data-a="ob-city"][data-v="Prague"]').getAttribute('aria-checked')).toBe('true');
    expect($('#onb [data-a="ob-city"][data-v="Rome"]').getAttribute('aria-checked')).toBe('false');
    expect($('#onb .opt b, #onb .opt small')).toBeNull();

    // Step 2: multi-select interests
    click('[data-a="ob-next"]');
    expect($('.onb-steps').getAttribute('aria-valuenow')).toBe('2');
    expect($('#onb fieldset.choice-group legend.sr-only').textContent).toBe('Interests');
    expect($('#onb [data-a="ob-toggle"]').getAttribute('aria-pressed')).toMatch(/^(true|false)$/);
    expect($('#onb .opt b, #onb .opt small')).toBeNull();

    // Step 3: single-select budget/freq/group radiogroups
    click('[data-a="ob-next"]');
    expect($('.onb-steps').getAttribute('aria-valuenow')).toBe('3');
    const groups = [...document.querySelectorAll('#onb .opt-pills[role="radiogroup"]')];
    expect(groups).toHaveLength(3);
    for (const g of groups) {
      const radios = [...g.querySelectorAll('[role="radio"]')];
      expect(radios.length).toBeGreaterThan(0);
      expect(radios.filter(r => r.getAttribute('aria-checked') === 'true')).toHaveLength(1);
    }
    expect($('#onb .opt-pills small')).toBeNull();

    // Step 4 & 5: multi-select social & wellbeing
    click('[data-a="ob-next"]');
    expect($('#onb fieldset.choice-group legend.sr-only')).not.toBeNull();
    expect($('#onb [data-a="ob-toggle"]').getAttribute('aria-pressed')).toMatch(/^(true|false)$/);
    click('[data-a="ob-next"]');
    expect($('#onb fieldset.choice-group legend.sr-only')).not.toBeNull();
    expect($('#onb [data-a="ob-toggle"]').getAttribute('aria-pressed')).toMatch(/^(true|false)$/);

    click('[data-a="ob-close"]');
    expect($('#onb')).toBeNull();
  });
});
