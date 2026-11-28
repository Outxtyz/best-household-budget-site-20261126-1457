// Hearth boot: tiny hash router. Each route draws its view from the state,
// binds its controls, and saves every change back to localStorage.
import { loadState, saveState, resetState } from './data.js';
import {
  renderDashboard,
  renderExpenses,
  renderBudget,
  renderGoals,
  renderCalculator,
  bind,
} from './views.js';

const routes = {
  dashboard: { render: renderDashboard, title: 'Dashboard' },
  expenses: { render: renderExpenses, title: 'Expenses' },
  budget: { render: renderBudget, title: 'Budget' },
  goals: { render: renderGoals, title: 'Goals' },
  calculator: { render: renderCalculator, title: '50/30/20' },
};

let state = loadState();
const filter = { category: 'all', q: '', sort: 'newest' };
const viewEl = document.getElementById('view');

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  const name = hash.split('/')[0] || 'dashboard';
  return routes[name] ? name : 'dashboard';
}

function render() {
  const name = currentRoute();
  const route = routes[name];
  const wasSearching = document.activeElement?.id === 'f-q';
  const caret = wasSearching ? document.activeElement.selectionStart : 0;
  document.title = `Hearth — ${route.title} · Household Budget`;
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === name);
  });
  const html = name === 'expenses' ? route.render(state, filter) : route.render(state);
  viewEl.innerHTML = html;
  bind(name, state, () => render(), filter);
  if (wasSearching) {
    // typing in search re-renders the table: put the caret back where it was
    const q = document.getElementById('f-q');
    if (q) {
      q.focus();
      q.setSelectionRange(caret, caret);
    }
  }
}

function refresh() {
  saveState(state);
  render();
}

window.addEventListener('hashchange', () => render());

document.getElementById('reset-demo').addEventListener('click', () => {
  if (window.confirm('Reset Hearth to the example Rivera household data? Your edits will be lost.')) {
    state = resetState();
    filter.category = 'all';
    filter.q = '';
    filter.sort = 'newest';
    render();
  }
});

render();
