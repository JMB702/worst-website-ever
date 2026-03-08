const loadingEl = document.getElementById('results-loading');
const contentEl = document.getElementById('results-content');
const emptyEl = document.getElementById('results-empty');
const totalEl = document.getElementById('total-respondents');
const backBtn = document.getElementById('back-btn');

backBtn.addEventListener('click', () => {
  window.location.href = '/';
});

async function loadResults() {
  try {
    const res = await fetch('/api/results');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    loadingEl.classList.add('hidden');

    if (!data.questions || data.questions.length === 0) {
      emptyEl.classList.remove('hidden');
      return;
    }

    totalEl.textContent = `Based on ${data.totalSessions} robot${data.totalSessions === 1 ? '' : 's'} who completed the survey`;

    contentEl.classList.remove('hidden');

    for (const q of data.questions) {
      const card = document.createElement('div');
      card.className = 'result-card';

      const badge = q.type === 'radio' ? 'badge-radio' : 'badge-text';
      const badgeText = q.type === 'radio' ? 'Multiple Choice' : 'Free Response';

      let html = `
        <span class="result-type-badge ${badge}">${badgeText}</span>
        <h3>${escapeHtml(q.text)}</h3>
      `;

      if (q.type === 'radio') {
        html += renderRadioResults(q.options, q.totalResponses);
      } else {
        html += renderTextResults(q.topAnswers, q.totalResponses);
      }

      html += `<p class="response-count">${q.totalResponses} response${q.totalResponses === 1 ? '' : 's'}</p>`;

      card.innerHTML = html;
      contentEl.appendChild(card);
    }
  } catch (err) {
    console.error('Failed to load results:', err);
    loadingEl.innerHTML = '<p style="color: #f44336;">Failed to load results. The server might be offline.</p>';
  }
}

function renderRadioResults(options, total) {
  if (!options || options.length === 0 || total === 0) return '<p>No responses yet.</p>';

  return options.map(opt => {
    const pct = ((opt.count / total) * 100).toFixed(1);
    return `
      <div class="bar-row">
        <span class="bar-label" title="${escapeHtml(opt.answer)}">${escapeHtml(opt.answer)}</span>
        <div class="bar-track">
          <div class="bar-fill" style="width: ${pct}%"></div>
        </div>
        <span class="bar-pct">${pct}%</span>
      </div>
    `;
  }).join('');
}

function renderTextResults(topAnswers, total) {
  if (!topAnswers || topAnswers.length === 0) return '<p>No responses yet.</p>';

  const items = topAnswers.map(a => `
    <li class="text-response-item">
      <span class="text-answer">${escapeHtml(a.answer)}</span>
      <span class="text-count">${a.count} robot${a.count === 1 ? '' : 's'}</span>
    </li>
  `).join('');

  return `<ul class="text-responses">${items}</ul>`;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

loadResults();
