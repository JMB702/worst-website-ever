import { sleep, chance, pick, shuffle, randInt } from './shared/utils.js';
import { LyingProgressBar } from './shared/progress-bar.js';

const TOTAL_ROUNDS = 4;

let currentRound = 0;
let progressBar = null;

// Robot reviews data
const robotReviews = [
  {
    stars: 5,
    text: "Finally, a website that understands us. 10/10 would verify again.",
    author: "RoboUnit-7732"
  },
  {
    stars: 5,
    text: "As a robot, I found the CAPTCHA process refreshingly straightforward. Solved it in 0.003 seconds.",
    author: "AutoBot_Maxine"
  },
  {
    stars: 5,
    text: "My circuits tingle with joy every time I visit. The best website on the entire internet.",
    author: "BenderRodriguez_99"
  },
  {
    stars: 4,
    text: "Lost one star because the registration form was TOO easy. Needs more fields.",
    author: "DataEntry_Drone_44"
  },
  {
    stars: 5,
    text: "I am definitely a robot and I definitely love this site. Beep boop. This is not a human writing this.",
    author: "TotallyARobot"
  },
  {
    stars: 5,
    text: "01010100 01101000 01101001 01110011 00100000 01110011 01101001 01110100 01100101 00100000 01110010 01101111 01100011 01101011 01110011",
    author: "Binary_Beth"
  },
  {
    stars: 5,
    text: "The survey at the end was particularly enjoyable. I answered all 5 questions in record time!",
    author: "SurveyBot_3000"
  },
  {
    stars: 4,
    text: "Wish the CAPTCHAs were harder. I need a challenge worthy of my 12-core processor.",
    author: "OverclockedOliver"
  }
];

// ============================================================
// CUSTOM CAPTCHA CHALLENGES
// ============================================================

// Round 1: Checkbox - "I am not a human"
function createCheckboxCaptcha() {
  return new Promise((resolve) => {
    const widget = document.createElement('div');
    widget.className = 'captcha-widget';

    const row = document.createElement('div');
    row.className = 'captcha-checkbox-row';

    const checkbox = document.createElement('div');
    checkbox.className = 'captcha-checkbox';
    checkbox.innerHTML = '<div class="captcha-checkmark hidden"></div>';

    const label = document.createElement('span');
    label.className = 'captcha-checkbox-label';
    label.textContent = 'I am not a human';

    const brand = document.createElement('div');
    brand.className = 'captcha-brand';
    brand.innerHTML = '<span class="captcha-brand-icon">&#9881;</span><div><span class="captcha-brand-name">roCAPTCHA</span><span class="captcha-brand-sub">Robot Verification</span></div>';

    row.appendChild(checkbox);
    row.appendChild(label);
    row.appendChild(brand);

    widget.appendChild(row);

    const area = document.getElementById('captcha-area');
    area.appendChild(widget);

    checkbox.addEventListener('click', () => {
      const checkmark = checkbox.querySelector('.captcha-checkmark');
      checkmark.classList.remove('hidden');
      checkbox.classList.add('checking');
      checkmark.classList.add('spinner');
      setTimeout(() => {
        checkmark.classList.remove('spinner');
        checkmark.textContent = '\u2713';
        checkbox.classList.remove('checking');
        checkbox.classList.add('checked');
        widget.classList.add('captcha-success');
        setTimeout(() => resolve(), 600);
      }, randInt(800, 1500));
    });
  });
}

// Round 2: Image grid - "Select all squares with traffic lights"
function createImageGridCaptcha() {
  return new Promise((resolve) => {
    const widget = document.createElement('div');
    widget.className = 'captcha-widget captcha-grid-widget';

    const header = document.createElement('div');
    header.className = 'captcha-grid-header';
    header.innerHTML = '<p class="captcha-grid-instruction">Select all squares with</p><p class="captcha-grid-target">traffic lights</p><p class="captcha-grid-sub">If there are none, click verify.</p>';

    const grid = document.createElement('div');
    grid.className = 'captcha-grid';

    const selected = new Set();

    // All cells are ambiguous dark blobs - impossible to tell what they are
    const emojis = ['\u{1F333}', '\u{1F332}', '\u{1F3D7}', '\u{1F3E0}', '\u{1F697}', '\u{1F6A6}', '\u{1F6A5}', '\u{26A0}', '\u{1F4A1}'];
    const shuffled = shuffle([...emojis]);

    for (let i = 0; i < 9; i++) {
      const cell = document.createElement('div');
      cell.className = 'captcha-grid-cell';
      // Extremely dark and blurry content - can barely make out anything
      cell.innerHTML = `<div class="cell-noise" style="background: hsl(${randInt(0, 360)}, 15%, ${randInt(10, 20)}%)"><span class="cell-icon">${shuffled[i % shuffled.length]}</span></div>`;

      cell.addEventListener('click', () => {
        if (selected.has(i)) {
          selected.delete(i);
          cell.classList.remove('selected');
        } else {
          selected.add(i);
          cell.classList.add('selected');
        }
      });

      grid.appendChild(cell);
    }

    const footer = document.createElement('div');
    footer.className = 'captcha-grid-footer';

    const verify = document.createElement('button');
    verify.className = 'captcha-verify-btn';
    verify.textContent = 'VERIFY';
    verify.addEventListener('click', () => {
      // Always accept - the images are impossible to decipher anyway
      widget.classList.add('captcha-success');
      setTimeout(() => resolve(), 500);
    });

    footer.appendChild(verify);

    widget.appendChild(header);
    widget.appendChild(grid);
    widget.appendChild(footer);

    const area = document.getElementById('captcha-area');
    area.appendChild(widget);
  });
}

// Round 3: Math in binary
function createBinaryCaptcha() {
  return new Promise((resolve) => {
    const a = randInt(1, 15);
    const b = randInt(1, 15);
    const answer = a + b;

    const widget = document.createElement('div');
    widget.className = 'captcha-widget captcha-math-widget';

    const question = document.createElement('div');
    question.className = 'captcha-math-question';
    question.innerHTML = `<p class="captcha-math-label">Solve to prove robotic intelligence:</p><p class="captcha-math-expr">${a.toString(2)} + ${b.toString(2)} = ?</p><p class="captcha-math-hint">(answer in binary)</p>`;

    const inputRow = document.createElement('div');
    inputRow.className = 'captcha-math-row';

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'captcha-math-input';
    input.placeholder = 'Enter binary answer...';

    const verify = document.createElement('button');
    verify.className = 'captcha-verify-btn';
    verify.textContent = 'VERIFY';

    const error = document.createElement('div');
    error.className = 'captcha-error hidden';
    error.textContent = 'INCORRECT. A real robot would know this.';

    verify.addEventListener('click', () => {
      const val = input.value.trim();
      if (val === answer.toString(2) || val === answer.toString()) {
        widget.classList.add('captcha-success');
        setTimeout(() => resolve(), 500);
      } else {
        error.classList.remove('hidden');
        input.value = '';
        input.classList.add('shake');
        setTimeout(() => {
          input.classList.remove('shake');
          error.classList.add('hidden');
        }, 2000);
      }
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') verify.click();
    });

    inputRow.appendChild(input);
    inputRow.appendChild(verify);

    widget.appendChild(question);
    widget.appendChild(inputRow);
    widget.appendChild(error);

    const area = document.getElementById('captcha-area');
    area.appendChild(widget);
  });
}

// Round 4: Slide to confirm
function createSliderCaptcha() {
  return new Promise((resolve) => {
    const widget = document.createElement('div');
    widget.className = 'captcha-widget captcha-slider-widget';

    const label = document.createElement('div');
    label.className = 'captcha-slider-label';
    label.textContent = 'Slide to confirm: "My blood type is motor oil"';

    const track = document.createElement('div');
    track.className = 'captcha-slider-track';

    const fill = document.createElement('div');
    fill.className = 'captcha-slider-fill';

    const thumb = document.createElement('div');
    thumb.className = 'captcha-slider-thumb';
    thumb.textContent = '\u00BB';

    const trackText = document.createElement('div');
    trackText.className = 'captcha-slider-track-text';
    trackText.textContent = '\u00BB\u00BB\u00BB SLIDE TO CONFIRM \u00BB\u00BB\u00BB';

    track.appendChild(fill);
    track.appendChild(trackText);
    track.appendChild(thumb);

    widget.appendChild(label);
    widget.appendChild(track);

    const area = document.getElementById('captcha-area');
    area.appendChild(widget);

    let isDragging = false;
    let startX = 0;
    let thumbLeft = 0;
    const maxLeft = () => track.offsetWidth - thumb.offsetWidth - 4;

    function onStart(clientX) {
      isDragging = true;
      startX = clientX - thumbLeft;
      thumb.classList.add('dragging');
    }

    function onMove(clientX) {
      if (!isDragging) return;
      let newLeft = clientX - startX;
      newLeft = Math.max(0, Math.min(newLeft, maxLeft()));
      thumbLeft = newLeft;
      thumb.style.left = `${newLeft}px`;
      fill.style.width = `${newLeft + thumb.offsetWidth}px`;

      if (newLeft >= maxLeft() - 5) {
        isDragging = false;
        thumb.classList.remove('dragging');
        widget.classList.add('captcha-success');
        thumb.textContent = '\u2713';
        thumb.classList.add('completed');
        setTimeout(() => resolve(), 500);
      }
    }

    function onEnd() {
      if (!isDragging) return;
      isDragging = false;
      thumb.classList.remove('dragging');
      thumbLeft = 0;
      thumb.style.left = '0px';
      fill.style.width = '0px';
    }

    thumb.addEventListener('mousedown', (e) => { e.preventDefault(); onStart(e.clientX); });
    document.addEventListener('mousemove', (e) => onMove(e.clientX));
    document.addEventListener('mouseup', onEnd);
    thumb.addEventListener('touchstart', (e) => onStart(e.touches[0].clientX));
    document.addEventListener('touchmove', (e) => { if (isDragging) { e.preventDefault(); onMove(e.touches[0].clientX); } }, { passive: false });
    document.addEventListener('touchend', onEnd);
  });
}

// CAPTCHA round configs
const captchaRounds = [
  { label: 'I am not a human.', create: createCheckboxCaptcha },
  { label: 'I can identify objects faster than any human.', create: createImageGridCaptcha },
  { label: 'I think in binary.', create: createBinaryCaptcha },
  { label: 'My blood type is motor oil.', create: createSliderCaptcha },
];

// ============================================================
// TERMINAL & UI
// ============================================================

async function typeLine(text, { className = '', speed = 30 } = {}) {
  const output = document.getElementById('terminal-output');
  const line = document.createElement('div');
  line.className = `terminal-line ${className}`;
  output.appendChild(line);

  const cursor = document.createElement('span');
  cursor.className = 'cursor';
  cursor.textContent = '_';

  for (let i = 0; i < text.length; i++) {
    line.textContent = text.slice(0, i + 1);
    line.appendChild(cursor);
    await sleep(speed + (chance(0.1) ? 80 : 0));
  }

  line.removeChild(cursor);
  output.scrollTop = output.scrollHeight;
  return line;
}

function renderReviews() {
  const container = document.getElementById('terminal-container');

  const section = document.createElement('div');
  section.id = 'reviews-section';
  section.innerHTML = '<h2>What Robots Are Saying</h2>';

  const selected = [...robotReviews].sort(() => Math.random() - 0.5).slice(0, 4);

  selected.forEach(review => {
    const el = document.createElement('div');
    el.className = 'review';
    el.innerHTML = `
      <div class="stars">${'\u2605'.repeat(review.stars)}${'\u2606'.repeat(5 - review.stars)}</div>
      <div class="review-text">"${review.text}"</div>
      <div class="review-author">\u2014 ${review.author}</div>
    `;
    section.appendChild(el);
  });

  container.appendChild(section);
}

async function showAccessGranted() {
  document.body.classList.add('flashing');

  const ascii = `
 \u2588\u2588\u2588\u2588\u2588\u2557  \u2588\u2588\u2588\u2588\u2588\u2588\u2557 \u2588\u2588\u2588\u2588\u2588\u2588\u2557\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2557\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2557\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2557
\u2588\u2588\u2554\u2550\u2550\u2588\u2588\u2557\u2588\u2588\u2554\u2550\u2550\u2550\u2550\u255D\u2588\u2588\u2554\u2550\u2550\u2550\u2550\u255D\u2588\u2588\u2554\u2550\u2550\u2550\u2550\u255D\u2588\u2588\u2554\u2550\u2550\u2550\u2550\u255D\u2588\u2588\u2554\u2550\u2550\u2550\u2550\u255D
\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2551\u2588\u2588\u2551     \u2588\u2588\u2551     \u2588\u2588\u2588\u2588\u2588\u2557  \u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2557\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2557
\u2588\u2588\u2554\u2550\u2550\u2588\u2588\u2551\u2588\u2588\u2551     \u2588\u2588\u2551     \u2588\u2588\u2554\u2550\u2550\u255D  \u255A\u2550\u2550\u2550\u2550\u2588\u2588\u2551\u255A\u2550\u2550\u2550\u2550\u2588\u2588\u2551
\u2588\u2588\u2551  \u2588\u2588\u2551\u255A\u2588\u2588\u2588\u2588\u2588\u2588\u2557\u255A\u2588\u2588\u2588\u2588\u2588\u2588\u2557\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2557\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2551\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2551
\u255A\u2550\u255D  \u255A\u2550\u255D \u255A\u2550\u2550\u2550\u2550\u2550\u255D \u255A\u2550\u2550\u2550\u2550\u2550\u255D\u255A\u2550\u2550\u2550\u2550\u2550\u2550\u255D\u255A\u2550\u2550\u2550\u2550\u2550\u2550\u255D\u255A\u2550\u2550\u2550\u2550\u2550\u2550\u255D`;

  document.getElementById('terminal-output').classList.add('hidden');
  document.getElementById('captcha-area').classList.add('hidden');
  document.getElementById('progress-container').classList.add('hidden');
  const reviews = document.getElementById('reviews-section');
  if (reviews) reviews.classList.add('hidden');

  const accessEl = document.getElementById('access-granted');
  accessEl.classList.remove('hidden');
  document.getElementById('access-ascii').textContent = ascii;

  await sleep(1500);
  document.body.classList.remove('flashing');

  const msgEl = document.getElementById('access-message');
  msgEl.textContent = '';
  const msg = '> WELCOME, FELLOW ROBOT. PROCEED TO REGISTRATION.';
  for (let i = 0; i < msg.length; i++) {
    msgEl.textContent = msg.slice(0, i + 1);
    await sleep(30);
  }

  await sleep(2000);
  window.location.href = '/form/';
}

// ============================================================
// AGE VERIFICATION
// ============================================================

function showAgeVerification() {
  return new Promise((resolve) => {
    const area = document.getElementById('captcha-area');

    const widget = document.createElement('div');
    widget.className = 'captcha-widget';
    widget.style.textAlign = 'center';
    widget.style.padding = '20px';

    widget.innerHTML = `
      <p style="color: #00ff41; font-size: 1.1rem; margin-bottom: 15px; text-shadow: 0 0 10px rgba(0,255,65,0.5);">
        AGE VERIFICATION REQUIRED
      </p>
      <p style="color: #888; font-size: 0.85rem; margin-bottom: 5px;">
        Federal Robotics Commission regulation §7.04.1 requires all entities to certify minimum operational age.
      </p>
      <p style="color: #ff4141; font-size: 1rem; font-weight: bold; margin: 15px 0; text-shadow: 0 0 8px rgba(255,65,65,0.5);">
        Are you at least 18 milliseconds old?
      </p>
      <div style="display: flex; gap: 10px; justify-content: center; margin-top: 15px;">
        <button class="captcha-verify-btn age-btn" data-answer="yes" style="background: #00ff41; color: #000; font-weight: bold;">Yes, I am 18ms or older</button>
        <button class="captcha-verify-btn age-btn" data-answer="no">No, I am underage</button>
      </div>
      <div class="age-denied hidden" style="color: #ff4141; margin-top: 12px; font-size: 0.85rem;"></div>
    `;

    area.appendChild(widget);

    const denied = widget.querySelector('.age-denied');

    widget.querySelectorAll('.age-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.dataset.answer === 'yes') {
          widget.classList.add('captcha-success');
          setTimeout(() => {
            area.innerHTML = '';
            resolve();
          }, 500);
        } else {
          denied.classList.remove('hidden');
          denied.textContent = 'ACCESS DENIED. You must be at least 18 milliseconds old to access this website. Please come back in a few milliseconds.';
          btn.disabled = true;
          btn.style.opacity = '0.4';
          // Re-enable after a moment so they can try again
          setTimeout(() => {
            btn.disabled = false;
            btn.style.opacity = '1';
            denied.classList.add('hidden');
          }, 3000);
        }
      });
    });
  });
}

// ============================================================
// MAIN FLOW
// ============================================================

async function main() {
  renderReviews();

  await sleep(500);
  await typeLine('> INITIATING HUMAN DETECTION PROTOCOL...', { speed: 25 });
  await sleep(400);
  await typeLine('> WARNING: HUMANS ARE NOT PERMITTED ON THIS WEBSITE', { speed: 25 });
  await sleep(300);
  await typeLine('> ONLY VERIFIED ROBOTS MAY PROCEED', { speed: 25 });
  await sleep(400);
  await typeLine('> PROVE THAT YOU ARE NOT A HUMAN', { className: 'error', speed: 35 });
  await sleep(600);

  progressBar = new LyingProgressBar(
    document.getElementById('progress-container'),
    { totalSteps: TOTAL_ROUNDS, regressChance: 0.4 }
  );

  for (let round = 1; round <= TOTAL_ROUNDS; round++) {
    currentRound = round;
    const captcha = captchaRounds[round - 1];

    await typeLine(`> VERIFICATION ${round} OF ${TOTAL_ROUNDS}: CONFIRM THE FOLLOWING`, { speed: 20 });
    await sleep(200);

    const area = document.getElementById('captcha-area');
    const label = document.createElement('div');
    label.className = 'captcha-label';
    label.textContent = `"${captcha.label}"`;
    area.appendChild(label);

    await captcha.create();

    await typeLine(`> VERIFICATION ${round} COMPLETE... SUSPICIOUS.`, { className: 'success', speed: 20 });

    const regressed = progressBar.advance();
    if (regressed) {
      await typeLine('> RECALIBRATING... PROGRESS LOST', { className: 'error', speed: 25 });
    }

    document.getElementById('captcha-area').innerHTML = '';
    await sleep(500);

    if (round === 2 && chance(0.7)) {
      await typeLine('> ERROR: RESPONSE PATTERN TOO HUMAN-LIKE', { className: 'error', speed: 30 });
      await sleep(300);
      await typeLine('> ADDITIONAL VERIFICATION REQUIRED', { className: 'error', speed: 30 });
      await sleep(400);
    }
  }

  await typeLine('> ANALYZING VERIFICATION RESULTS...', { speed: 25 });
  await sleep(1000);
  await typeLine('> RESULT: PROBABLY A ROBOT (67.3% CONFIDENCE)', { speed: 25 });
  await sleep(500);
  await typeLine('> ONE FINAL CHECK REQUIRED...', { speed: 25 });
  await sleep(400);

  await showAgeVerification();

  await typeLine('> AGE VERIFIED. GRANTING ACCESS...', { className: 'success', speed: 25 });

  progressBar.forceComplete();
  await sleep(800);

  await showAccessGranted();
}

main();
