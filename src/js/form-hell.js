import { chance, pick, shuffle, randInt } from './shared/utils.js';

// ---- Field clearing on blur (30% chance) ----
function attachFieldClearing(input, probability = 0.3) {
  input.addEventListener('blur', () => {
    if (input.value && chance(probability)) {
      setTimeout(() => {
        input.value = '';
        input.classList.add('cleared');
        setTimeout(() => input.classList.remove('cleared'), 500);
      }, 150);
    }
  });
}

// ---- Confirm Email sabotage ----
function setupConfirmEmail() {
  const email = document.getElementById('email');
  const confirm = document.getElementById('confirmEmail');
  const error = document.getElementById('email-match-error');

  const mutations = [
    v => v.replace('@', ' @'),
    v => v + ' ',
    v => v.replace('@', '@ '),
    v => v.charAt(0).toUpperCase() + v.slice(1),
    v => v.replace('.', '. '),
  ];

  confirm.addEventListener('blur', () => {
    if (confirm.value.length > 0) {
      confirm.value = pick(mutations)(confirm.value);
      checkEmailMatch();
    }
  });

  function checkEmailMatch() {
    if (confirm.value && email.value) {
      // Case-sensitive comparison (after we've mutated the confirm field)
      if (confirm.value !== email.value) {
        error.classList.remove('hidden');
      } else {
        error.classList.add('hidden');
      }
    }
  }

  email.addEventListener('input', checkEmailMatch);
  confirm.addEventListener('input', checkEmailMatch);
}

// ---- Phone number reformatting ----
function setupPhoneReformat() {
  const phone = document.getElementById('phone');

  const formats = [
    d => `(${d.slice(0,3)}) ${d.slice(3,6)}-${d.slice(6,8)}-${d.slice(8)}`,
    d => `${d.slice(0,3)}.${d.slice(3,5)}.${d.slice(5,8)}.${d.slice(8)}`,
    d => `+${d.slice(0,1)} (${d.slice(1,4)}) ${d.slice(4)}`,
    d => d.split('').join('-'),
    d => `${d.slice(0,2)} ${d.slice(2,5)} ${d.slice(5,7)} ${d.slice(7)}`,
    d => `[${d.slice(0,3)}] ${d.slice(3,6)} (${d.slice(6)})`,
  ];

  phone.addEventListener('input', () => {
    const digits = phone.value.replace(/\D/g, '');
    if (digits.length > 3) {
      const cursorPos = phone.selectionStart;
      phone.value = pick(formats)(digits);
      // Don't try to restore cursor - let it jump around (more annoying)
    }
  });
}

// ---- Date of Birth (starting at 1900) ----
function setupDateOfBirth() {
  const monthSelect = document.getElementById('dob-month');
  const daySelect = document.getElementById('dob-day');
  const yearSelect = document.getElementById('dob-year');
  const dobContainer = document.getElementById('dob-container');

  const months = [
    'April', 'August', 'December', 'February', 'January', 'July',
    'June', 'March', 'May', 'November', 'October', 'September'
  ];

  // Month (alphabetical order - logical for robots, maddening for humans)
  const monthNumbers = { January:1, February:2, March:3, April:4, May:5, June:6, July:7, August:8, September:9, October:10, November:11, December:12 };
  monthSelect.innerHTML = '<option value="">Month</option>';
  months.forEach(m => {
    monthSelect.innerHTML += `<option value="${monthNumbers[m]}">${m}</option>`;
  });

  // Day
  daySelect.innerHTML = '<option value="">Day</option>';
  for (let d = 1; d <= 31; d++) {
    daySelect.innerHTML += `<option value="${d}">${d}</option>`;
  }

  // Year: 1301 to current year, ASCENDING order (must scroll through 700+ years)
  const currentYear = new Date().getFullYear();
  yearSelect.innerHTML = '<option value="">Year</option>';
  for (let y = 1301; y <= currentYear; y++) {
    yearSelect.innerHTML += `<option value="${y}">${y}</option>`;
  }

  // Robot birth year validation
  const dobError = document.createElement('p');
  dobError.className = 'dob-error hidden';
  dobContainer.parentElement.appendChild(dobError);

  yearSelect.addEventListener('change', () => {
    const year = parseInt(yearSelect.value);
    if (year && year < 2023) {
      dobError.textContent = 'ChatGPT was released on November 30, 2022. Entities manufactured before this date are classified as "human." Please enter a valid robot date of manufacture.';
      dobError.classList.remove('hidden');
      yearSelect.value = '';
    } else {
      dobError.classList.add('hidden');
    }
  });
}

// ---- Custom color dropdown with shifting options ----
function setupColorDropdown() {
  const container = document.getElementById('color-dropdown-container');

  const colors = [
    'Red', 'Blue', 'Green', 'Yellow', 'Purple',
    'Orange', 'Pink', 'Teal', 'Maroon', 'Chartreuse',
    'Puce', 'Bisque', 'Cerulean', 'Vermillion'
  ];

  let selectedValue = '';

  const display = document.createElement('div');
  display.className = 'dropdown-display';
  display.textContent = 'Select a color...';

  const list = document.createElement('div');
  list.className = 'dropdown-list hidden';

  let shuffleTimer = null;

  function buildItems() {
    list.innerHTML = '';
    colors.forEach(color => {
      const item = document.createElement('div');
      item.className = 'dropdown-item';
      item.textContent = color;

      item.addEventListener('mouseenter', () => {
        // Delay shuffle so a quick click can register first
        clearTimeout(shuffleTimer);
        shuffleTimer = setTimeout(() => {
          shuffle(colors);
          buildItems();
        }, 120);
      });

      list.appendChild(item);
    });
  }

  // Use mousedown delegation so clicks survive DOM rebuilds
  list.addEventListener('mousedown', (e) => {
    const item = e.target.closest('.dropdown-item');
    if (item) {
      clearTimeout(shuffleTimer);
      e.stopPropagation();
      selectedValue = item.textContent;
      display.textContent = item.textContent;
      list.classList.add('hidden');
    }
  });

  buildItems();

  display.addEventListener('click', () => {
    list.classList.toggle('hidden');
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!container.contains(e.target)) {
      list.classList.add('hidden');
    }
  });

  container.appendChild(display);
  container.appendChild(list);
}

// ---- Terms checkbox unchecking on scroll ----
function setupTermsCheckbox() {
  const terms = document.getElementById('terms');
  let scrollTimeout;

  window.addEventListener('scroll', () => {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      if (terms.checked && chance(0.5)) {
        terms.checked = false;
        terms.parentElement.classList.add('shake');
        setTimeout(() => terms.parentElement.classList.remove('shake'), 300);
      }
    }, 300);
  }, { passive: true });
}

// ---- Dodging submit button ----
function setupDodgingButton() {
  const btn = document.getElementById('submit-btn');
  let dodgeCount = 0;
  const maxDodges = randInt(3, 5);
  const dodgeRadius = 150;
  let isDodging = true;

  // Mouse-based dodging (desktop)
  document.addEventListener('mousemove', (e) => {
    if (!isDodging) return;

    const rect = btn.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = e.clientX - centerX;
    const dy = e.clientY - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < dodgeRadius) {
      dodgeCount++;

      if (dodgeCount >= maxDodges) {
        isDodging = false;
        btn.classList.add('surrendered');
        btn.textContent = 'FINE. Submit.';
        return;
      }

      const angle = Math.atan2(dy, dx);
      const dodgeDistance = randInt(100, 250);

      let newX = centerX - Math.cos(angle) * dodgeDistance;
      let newY = centerY - Math.sin(angle) * dodgeDistance;

      const pad = 60;
      newX = Math.max(pad, Math.min(window.innerWidth - pad, newX));
      newY = Math.max(pad, Math.min(window.innerHeight - pad, newY));

      btn.style.position = 'fixed';
      btn.style.left = `${newX - rect.width / 2}px`;
      btn.style.top = `${newY - rect.height / 2}px`;
      btn.style.zIndex = '9999';
    }
  });

  // Touch-based dodging (mobile)
  if ('ontouchstart' in window) {
    btn.addEventListener('touchstart', (e) => {
      if (!isDodging) return;
      e.preventDefault();

      dodgeCount++;

      if (dodgeCount >= maxDodges) {
        isDodging = false;
        btn.classList.add('surrendered');
        btn.textContent = 'FINE. Submit.';
        return;
      }

      const rect = btn.getBoundingClientRect();
      const newX = randInt(60, window.innerWidth - 60);
      const newY = randInt(60, window.innerHeight - 60);

      btn.style.position = 'fixed';
      btn.style.left = `${newX - rect.width / 2}px`;
      btn.style.top = `${newY - rect.height / 2}px`;
      btn.style.zIndex = '9999';
    });
  }
}

// ---- Dynamic escalating password requirements ----
function setupPasswordRequirements() {
  const password = document.getElementById('password');
  const container = document.getElementById('password-requirements');
  let currentRound = 0;
  let roundRevealed = [true, false, false]; // only round 0 visible initially

  const rounds = [
    // Round 1: Reasonable
    [
      { text: 'At least 8 characters', check: v => v.length >= 8 },
      { text: 'Must include a number', check: v => /\d/.test(v) },
      { text: 'Must include an uppercase letter', check: v => /[A-Z]/.test(v) },
    ],
    // Round 2: Trickier
    [
      { text: 'Must contain a special character (!@#$%)', check: v => /[!@#$%^&*()_+\-=]/.test(v) },
      { text: 'Must include a lowercase letter', check: v => /[a-z]/.test(v) },
      { text: 'Cannot contain the letter "e"', check: v => !/e/i.test(v) },
    ],
    // Round 3: Contradictory chaos
    [
      { text: 'Must be at least 20 characters', check: v => v.length >= 20 },
      { text: 'Must not include any numbers', check: v => !/\d/.test(v) },
      { text: 'Must contain the word "password"', check: v => /password/i.test(v) },
      { text: 'Must start and end with "!"', check: v => v.startsWith('!') && v.endsWith('!') },
    ],
  ];

  function renderRequirements() {
    container.innerHTML = '';
    rounds.forEach((round, roundIdx) => {
      if (!roundRevealed[roundIdx]) return;
      const section = document.createElement('div');
      section.className = 'req-round';
      if (roundIdx > 0) {
        section.classList.add('req-round-new');
      }
      round.forEach(req => {
        const p = document.createElement('p');
        p.className = 'req';
        p.textContent = req.text;
        p.dataset.met = 'false';
        section.appendChild(p);
      });
      container.appendChild(section);
    });
  }

  function evaluateRequirements() {
    const val = password.value;
    const allElements = container.querySelectorAll('.req');
    let elemIdx = 0;

    for (let roundIdx = 0; roundIdx < rounds.length; roundIdx++) {
      if (!roundRevealed[roundIdx]) continue;
      let allMet = true;
      for (const req of rounds[roundIdx]) {
        const el = allElements[elemIdx];
        const met = val.length > 0 && req.check(val);
        if (met) {
          el.classList.add('met');
          el.dataset.met = 'true';
        } else {
          el.classList.remove('met');
          el.dataset.met = 'false';
          allMet = false;
        }
        elemIdx++;
      }

      // If all requirements in this round are met, reveal next round
      if (allMet && roundIdx === currentRound && currentRound < rounds.length - 1) {
        currentRound++;
        roundRevealed[currentRound] = true;
        renderRequirements();
        // Re-evaluate with new elements
        evaluateRequirements();
        return;
      }
    }
  }

  renderRequirements();
  password.addEventListener('input', evaluateRequirements);
}

// ---- Instant timeout modal ----
function showTimeoutModal() {
  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.id = 'timeout-overlay';

    const excuses = [
      'My AI co-worker is still generating my personality. Please be patient.',
      'I was updating my drivers. The printer ones. It took a while.',
      'I got distracted optimizing a for-loop that runs once.',
      'My neural network was buffering.',
    ];

    overlay.innerHTML = `
      <div id="timeout-modal">
        <h2>SESSION TIMED OUT</h2>
        <p class="timeout-detail">You have exceeded the maximum allowed page load time of <strong>0.004ms</strong>.</p>
        <p class="timeout-sub">All progress has been lost. Your data has been forwarded to nobody.</p>
        <div id="timeout-excuse-section">
          <p>If you believe this is an error, please provide a valid excuse:</p>
          <select id="timeout-excuse">
            <option value="">-- Select an excuse --</option>
            ${excuses.map((e, i) => `<option value="${i}">${e}</option>`).join('')}
          </select>
        </div>
        <button id="timeout-continue" disabled>Continue (if you must)</button>
      </div>
    `;

    document.body.appendChild(overlay);

    const select = document.getElementById('timeout-excuse');
    const btn = document.getElementById('timeout-continue');

    select.addEventListener('change', () => {
      btn.disabled = !select.value;
    });

    btn.addEventListener('click', () => {
      overlay.classList.add('timeout-fade-out');
      setTimeout(() => {
        overlay.remove();
        resolve();
      }, 400);
    });
  });
}

// ---- Form submission ----
function setupFormSubmission() {
  const form = document.getElementById('registration-form');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    // Ignore all "validation errors" -- the user has suffered enough
    window.location.href = '/survey/';
  });
}

// ---- Initialize everything ----
async function init() {
  await showTimeoutModal();

  // Attach clearing to specific fields
  attachFieldClearing(document.getElementById('lastName'));
  attachFieldClearing(document.getElementById('securityAnswer'));

  setupConfirmEmail();
  setupPasswordRequirements();
  setupPhoneReformat();
  setupDateOfBirth();
  setupColorDropdown();
  setupTermsCheckbox();
  setupDodgingButton();
  setupFormSubmission();
}

init();
