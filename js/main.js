import { createClassifier } from './spam.js';

const $ = (id) => document.getElementById(id);
const input = $('msg');
const result = $('result');
let classify;
let timer;

function show(state, verdict, score = '', width = 0, why = '') {
  result.dataset.state = state;
  $('verdict').textContent = verdict;
  $('score').textContent = score;
  $('fill').style.width = `${width}%`;
  $('why').textContent = why;
  clearTimeout(timer);
  timer = setTimeout(() => { $('live').textContent = `${verdict}. ${score}`; }, 700);
}

function update() {
  if (!classify) return;
  if (!input.value.trim()) return show('idle', 'Type a message to check it');
  const { probability, known, reasons } = classify(input.value);
  if (!known) return show('idle', "I can't tell yet", '', 0, 'The model has not seen any of these words before.');
  const spam = probability >= 0.5;
  const percent = Math.min(99, Math.max(1, Math.round(probability * 100)));
  const words = (spam ? reasons : [...reasons].reverse())
    .filter((r) => (spam ? r.effect > 0 : r.effect < 0)).slice(0, 4).map((r) => `“${r.term}”`);
  show(spam ? 'spam' : 'ok', spam ? 'Looks like spam' : 'Looks normal', `${percent}% spam score`, percent,
    words.length ? `Strongest signals: ${words.join(', ')}` : '');
}

input.addEventListener('input', update);
document.querySelectorAll('[data-text]').forEach((button) => button.addEventListener('click', () => {
  input.value = button.dataset.text;
  update();
}));

try {
  const response = await fetch('data/spam-model.json');
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  classify = createClassifier(await response.json());
  update();
} catch (error) {
  console.error('Spam model failed to load', error);
  show('idle', "The demo couldn't load", '', 0, 'Refresh the page to try again.');
}
