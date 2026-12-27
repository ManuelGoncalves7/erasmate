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
    type('#obName', 'Ana <b>');
    click('[data-a="ob-next"]');
    expect($('#obName')).toBeNull();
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
});
