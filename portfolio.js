'use strict';

const navigation = document.querySelector('#nav');
const toggle = document.querySelector('.nav-toggle');
const header = document.querySelector('.site-header');
const menuLinks = [...document.querySelectorAll('#nav a,.contact-link')];
const sections = menuLinks.map(link => document.querySelector(link.hash));

function setMenu(open) {
  navigation.classList.toggle('shown', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  toggle.querySelector('use').setAttribute('href', open ? '#close' : '#menu');
}
toggle.addEventListener('click', () => {
  const open = !navigation.classList.contains('shown');
  setMenu(open);
  if (open) menuLinks[0].focus({preventScroll:true});
});
document.addEventListener('click', event => {
  if (!toggle.contains(event.target) && (!navigation.contains(event.target) || event.target.closest('a'))) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('shown')) {
    setMenu(false);
    toggle.focus({preventScroll:true});
  }
});
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
});
matchMedia('(min-width:761px)').addEventListener('change', () => setMenu(false));

let ticking = false;
function markCurrent() {
  ticking = false;
  const guide = header.offsetHeight + Math.min(132, innerHeight * .22);
  const end = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
  const active = end ? sections.length - 1 : sections.reduce((index, node, i) =>
    node.getBoundingClientRect().top <= guide ? i : index, 0);
  menuLinks.forEach((link, i) => {
    if (i === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
function queueMark() {
  if (!ticking) requestAnimationFrame(markCurrent);
  ticking = true;
}
window.addEventListener('scroll', queueMark, {passive:true});
window.addEventListener('resize', queueMark);
markCurrent();

for (const button of document.querySelectorAll('[data-project]')) {
  const dialog = document.getElementById(button.dataset.project);
  button.addEventListener('click', () => {
    setMenu(false);
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    }
  });
  dialog.addEventListener('close', () => button.focus({preventScroll:true}));
}

// Work with the same five fictitious records that the visitor sees.
const limit = document.getElementById('limit');
const events = [...document.querySelectorAll('#lens-dialog tbody tr')].map(row => {
  const [clock, account, result] = Array.from(row.cells, cell => cell.textContent);
  const [hour, minute] = clock.split(':').map(Number);
  return {row, clock, time:hour * 60 + minute, account, result};
});
function analyze() {
  const recent = new Map();
  const threshold = Number(limit.value);
  let firstMatch;
  for (const event of events) {
    event.row.removeAttribute('data-flagged');
    if (event.result !== 'Failure') continue;
    const attempts = (recent.get(event.account) || []).filter(e => event.time - e.time <= 5);
    attempts.push(event);
    recent.set(event.account, attempts);
    if (attempts.length >= threshold && !firstMatch) {
      firstMatch = event;
      event.row.setAttribute('data-flagged', '');
    }
  }
  document.getElementById('verdict').textContent = firstMatch
    ? firstMatch.account + ' flagged for review at ' + firstMatch.clock + ' UTC'
    : 'No accounts flagged';
  document.getElementById('reason').textContent = firstMatch
    ? 'Alex reached ' + threshold + ' failures in ' + (firstMatch.time - events[0].time) + ' minutes. Sam had no failures.'
    : 'Alex had three failures. Neither account reached the four-failure threshold.';
}
limit.addEventListener('change', analyze);
analyze();

const append = document.getElementById('append');
const field = document.getElementById('line');
const entries = document.getElementById('entries');
const lineStatus = document.getElementById('line-status');
append.addEventListener('submit', event => {
  event.preventDefault();
  const value = field.value.trim();
  if (!value) {
    lineStatus.textContent = 'Type a line before appending.';
    field.focus();
    return;
  }
  const li = document.createElement('li');
  li.textContent = value;
  entries.append(li);
  entries.scrollTop = entries.scrollHeight;
  field.value = '';
  lineStatus.textContent = 'Line added. The file now has ' + entries.children.length + ' lines.';
  field.focus();
});
document.getElementById('reset-file').addEventListener('click', () => {
  entries.replaceChildren(entries.firstElementChild);
  append.reset();
  lineStatus.textContent = 'Demo reset to one line.';
});

const copy = document.querySelector('#copy-email');
const address = document.querySelector('.email a');
const feedback = document.getElementById('copy-feedback');
let feedbackTimer;
copy.addEventListener('click', async () => {
  clearTimeout(feedbackTimer);
  try {
    await navigator.clipboard.writeText(address.textContent.trim());
    copy.querySelector('use').setAttribute('href', '#check');
    feedback.textContent = 'Email address copied';
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(address);
    selection.removeAllRanges();
    selection.addRange(range);
    feedback.textContent = 'Email selected. Copy it from your device’s menu.';
  }
  feedbackTimer = setTimeout(() => {
    copy.querySelector('use').setAttribute('href', '#copy');
    feedback.textContent = '';
  }, 4200);
});
