import confetti from 'canvas-confetti';
import { randInt } from './shared/utils.js';

// Fire confetti
function celebrate() {
  const duration = 3000;
  const end = Date.now() + duration;

  const frame = () => {
    confetti({
      particleCount: 3,
      angle: 60,
      spread: 55,
      origin: { x: 0, y: 0.7 },
    });
    confetti({
      particleCount: 3,
      angle: 120,
      spread: 55,
      origin: { x: 1, y: 0.7 },
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  };

  frame();
}

// Custom logout CAPTCHA - checkbox style
function createLogoutCaptcha(container) {
  return new Promise((resolve) => {
    const widget = document.createElement('div');
    widget.className = 'captcha-widget';
    widget.style.margin = '0 auto';

    const row = document.createElement('div');
    row.className = 'captcha-checkbox-row';

    const checkbox = document.createElement('div');
    checkbox.className = 'captcha-checkbox';
    checkbox.innerHTML = '<div class="captcha-checkmark hidden"></div>';

    const label = document.createElement('span');
    label.className = 'captcha-checkbox-label';
    label.textContent = 'I am ready to leave (I am still not a human)';

    const brand = document.createElement('div');
    brand.className = 'captcha-brand';
    brand.innerHTML = '<span class="captcha-brand-icon">&#9881;</span><div><span class="captcha-brand-name">roCAPTCHA</span><span class="captcha-brand-sub">Robot Verification</span></div>';

    row.appendChild(checkbox);
    row.appendChild(label);
    row.appendChild(brand);
    widget.appendChild(row);
    container.appendChild(widget);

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

// Logout flow
async function handleLogout() {
  const logoutBtn = document.getElementById('logout-btn');
  const captchaContainer = document.getElementById('logout-captcha');
  const messageEl = document.getElementById('logout-message');

  logoutBtn.style.display = 'none';
  captchaContainer.classList.remove('hidden');

  await createLogoutCaptcha(captchaContainer);

  captchaContainer.classList.add('hidden');
  messageEl.classList.remove('hidden');
  messageEl.textContent = 'You have been logged out. Thank you for visiting. Please never come back.';

  setTimeout(() => {
    window.location.href = '/';
  }, 4000);
}

// Initialize
document.getElementById('logout-btn').addEventListener('click', handleLogout);

// Celebrate on load
celebrate();
