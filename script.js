// Toggle all answers
const toggleAllBtn = document.getElementById('toggle-answers');
const toggleKuafuBtn = document.getElementById('toggle-kuafu');
const toggleYimaoBtn = document.getElementById('toggle-yimao');
const toggleIdiomsBtn = document.getElementById('toggle-idioms');
const toggleQuotesBtn = document.getElementById('toggle-quotes');

function toggleAnswers(scope) {
  const answers = Array.from(document.querySelectorAll('.answer'));
  const filtered = scope ? answers.filter(a => a.closest('.question')?.dataset.lesson === scope || a.closest('.fill')) : answers;
  const anyHidden = filtered.some(a => a.hasAttribute('hidden'));
  filtered.forEach(a => {
    if (anyHidden) {
      a.removeAttribute('hidden');
    } else {
      a.setAttribute('hidden', '');
    }
  });
}

toggleAllBtn?.addEventListener('click', () => toggleAnswers());
toggleKuafuBtn?.addEventListener('click', () => toggleAnswers('kuafu'));
toggleYimaoBtn?.addEventListener('click', () => toggleAnswers('yimao'));
toggleIdiomsBtn?.addEventListener('click', () => toggleAnswers('idioms'));
toggleQuotesBtn?.addEventListener('click', () => toggleAnswers('quotes'));



