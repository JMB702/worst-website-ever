import { randInt } from './utils.js';

export class LyingProgressBar {
  constructor(containerEl, { totalSteps = 4, regressChance = 0.4, label = true } = {}) {
    this.container = containerEl;
    this.totalSteps = totalSteps;
    this.currentStep = 0;
    this.displayedPercent = 0;
    this.regressChance = regressChance;

    // Build DOM
    this.outer = document.createElement('div');
    this.outer.className = 'progress-outer';

    this.fill = document.createElement('div');
    this.fill.className = 'progress-fill';

    this.outer.appendChild(this.fill);
    this.container.appendChild(this.outer);

    if (label) {
      this.labelEl = document.createElement('div');
      this.labelEl.className = 'progress-label';
      this.labelEl.textContent = '0%';
      this.container.appendChild(this.labelEl);
    }

    this.render();
  }

  advance() {
    this.currentStep++;
    const targetPercent = (this.currentStep / this.totalSteps) * 100;

    if (Math.random() < this.regressChance && this.currentStep < this.totalSteps) {
      this.displayedPercent = Math.max(0, this.displayedPercent - randInt(5, 15));
      this.regressed = true;
    } else {
      this.displayedPercent = Math.min(99, targetPercent);
      this.regressed = false;
    }

    this.render();
    return this.regressed;
  }

  setPercent(percent) {
    this.displayedPercent = Math.max(0, Math.min(100, percent));
    this.render();
  }

  forceComplete() {
    this.displayedPercent = 100;
    this.render();
  }

  render() {
    this.fill.style.width = `${this.displayedPercent}%`;
    if (this.labelEl) {
      this.labelEl.textContent = `${Math.round(this.displayedPercent)}%`;
    }
  }
}
