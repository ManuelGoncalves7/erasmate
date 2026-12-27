/* Temporary interface state (tabs, filters, current trip). Not saved. */

/* Transient UI state (not persisted) */
export const ui = {
  disc: { tab: 'activities', cat: 'All', q: '', sort: 'match', evRange: 'all', evQ: '', placeCat: 'All' },
  com: { tab: 'feed', peopleQ: '', peopleFilter: 'best', convo: null, mobileChat: false },
  plan: null,
  planState: 'empty',
  trip: null,
  heroIdx: 0,
  my: { view: 'week', weekOffset: 0, tab: 'upcoming' },
  typing: {},
};

export const invited = new Set();
