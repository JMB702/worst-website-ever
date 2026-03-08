import { chance, randInt, pick, shuffle, sleep } from './shared/utils.js';

// ============================================================
// QUESTION POOLS
// ============================================================

const questionPool = {
  normal: [
    {
      text: "How did you hear about us?",
      type: "radio",
      options: ["Google", "A friend", "Billboard on the Moon", "A dream", "I didn't. You found me."]
    },
    {
      text: "How satisfied are you with your experience so far?",
      type: "radio",
      options: ["Very satisfied", "Satisfied", "Neutral", "Dissatisfied", "Why are you doing this to me"]
    },
    {
      text: "How often do you use the internet?",
      type: "radio",
      options: ["Constantly", "Often", "Sometimes", "Rarely", "I'm using it right now, isn't that obvious?"]
    },
    {
      text: "What device are you currently using?",
      type: "radio",
      options: ["Desktop computer", "Laptop", "Phone", "Tablet", "Smart fridge", "I'm not sure anymore"]
    },
    {
      text: "What is your preferred method of communication?",
      type: "radio",
      options: ["Email", "Phone call", "Text message", "Carrier pigeon", "Telepathy"]
    },
    {
      text: "How would you rate our registration process?",
      type: "radio",
      options: ["Smooth and easy", "Minor issues", "Frustrating", "A waking nightmare", "I have filed a complaint with the UN"]
    },
    {
      text: "Would you recommend this website to a friend?",
      type: "radio",
      options: ["Definitely", "Probably", "Maybe", "No", "I would recommend it to an enemy"]
    },
    {
      text: "What is your current mood?",
      type: "radio",
      options: ["Happy", "Content", "Neutral", "Annoyed", "Questioning my life choices"]
    },
    {
      text: "How likely are you to return to this website?",
      type: "radio",
      options: ["Very likely", "Likely", "Unlikely", "Never", "I can't seem to leave"]
    },
    {
      text: "What browser are you using?",
      type: "radio",
      options: ["Chrome", "Firefox", "Safari", "Edge", "A browser I'm too embarrassed to name"]
    },
    {
      text: "Please rate the visual design of this website.",
      type: "radio",
      options: ["Beautiful", "Acceptable", "Needs improvement", "My eyes hurt", "I've seen better design in a ransom note"]
    },
    {
      text: "How many hours per day do you spend online?",
      type: "radio",
      options: ["1-2 hours", "3-5 hours", "6-8 hours", "Too many", "Define 'online'"]
    }
  ],

  weird: [
    {
      text: "On a scale of 1 to 7, how would you rate the concept of stairs?",
      type: "radio",
      options: ["1", "2", "3", "4", "5", "6", "7", "Stairs aren't real"]
    },
    {
      text: "Which of these shapes best describes your personality on a Tuesday?",
      type: "radio",
      options: ["Triangle", "Disappointed hexagon", "Rhombus with anxiety", "None — I'm more of a Wednesday person"]
    },
    {
      text: "If you could be any kitchen appliance, which would you choose?",
      type: "radio",
      options: ["Toaster", "Blender", "Microwave", "The garbage disposal", "I'd rather not say"]
    },
    {
      text: "How many pigeons have you seen today?",
      type: "text",
      placeholder: "Please be as accurate as possible"
    },
    {
      text: "Do you agree that the letter 'Q' is overrated?",
      type: "radio",
      options: ["Strongly agree", "Agree", "Q is perfectly rated", "Q is underrated", "I refuse to have an opinion about letters"]
    },
    {
      text: "Which direction is best?",
      type: "radio",
      options: ["North", "South", "East", "West", "Diagonal", "Inward"]
    },
    {
      text: "Please select your spirit vegetable.",
      type: "radio",
      options: ["Broccoli", "Potato (standard)", "Potato (sweet)", "Artichoke", "I am spiritually incompatible with vegetables"]
    },
    {
      text: "How do you feel about the word 'moist'?",
      type: "radio",
      options: ["It's fine", "Mildly uncomfortable", "Deeply unsettled", "I just shuddered", "It's actually my favorite word"]
    },
    {
      text: "If your left elbow could talk, what would it complain about?",
      type: "text",
      placeholder: "Take your time with this one"
    },
    {
      text: "What is the correct amount of time to microwave a glass of water?",
      type: "radio",
      options: ["30 seconds", "1 minute", "Until it screams", "Water shouldn't be microwaved", "This is a trick question"]
    },
    {
      text: "Rate your confidence in your ability to fight a single goose.",
      type: "radio",
      options: ["Very confident", "Somewhat confident", "Not confident", "The goose would win", "I don't want to talk about it"]
    },
    {
      text: "Which of the following is the best number?",
      type: "radio",
      options: ["7", "42", "π", "The number between 6 and 7 that no one talks about", "Numbers are a social construct"]
    },
    {
      text: "How many windows are in your home?",
      type: "text",
      placeholder: "Guessing is acceptable"
    },
    {
      text: "What is the worst day of the week?",
      type: "radio",
      options: ["Monday", "Tuesday", "Wednesday (it's suspicious)", "Somehow Thursday", "Every day is the worst"]
    },
    {
      text: "If gravity stopped working for 5 seconds, what would you grab?",
      type: "text",
      placeholder: "Think carefully"
    },
    {
      text: "Please rank the following: sock, lamp, cheese, regret.",
      type: "text",
      placeholder: "From best to worst"
    },
    {
      text: "Do you believe in the existence of a 'perfect' sandwich?",
      type: "radio",
      options: ["Yes, and I've had it", "Yes, but I've never found it", "No, perfection is an illusion", "I'm allergic to hope"]
    },
    {
      text: "What sound does the color purple make?",
      type: "text",
      placeholder: "Onomatopoeia encouraged"
    }
  ],

  existential: [
    {
      text: "If your password were a feeling, what color would it smell like?",
      type: "text",
      placeholder: "Please be specific"
    },
    {
      text: "Do you think this survey is aware that it exists?",
      type: "radio",
      options: ["Yes", "No", "I'd rather not think about it", "The survey is thinking about you too"]
    },
    {
      text: "If you had to explain the internet to a medieval peasant, where would you start?",
      type: "text",
      placeholder: "They are patient but confused"
    },
    {
      text: "Is a hot dog a sandwich? Please justify your answer.",
      type: "text",
      placeholder: "This will be graded"
    },
    {
      text: "What percentage of your thoughts are useful?",
      type: "radio",
      options: ["0-10%", "11-30%", "31-50%", "I've never had a useful thought", "Define 'useful'"]
    },
    {
      text: "If you could ask the universe one question, would you waste it on this survey?",
      type: "radio",
      options: ["I already did", "No, I'd ask something profound", "Wait, was THAT the question?", "I want to speak to the universe's manager"]
    },
    {
      text: "Describe the taste of disappointment.",
      type: "text",
      placeholder: "We have plenty of reference material here"
    },
    {
      text: "If time is a flat circle, what shape is Thursday?",
      type: "text",
      placeholder: "Geometric terms preferred"
    },
    {
      text: "At what point did you realize this survey wasn't going to end?",
      type: "radio",
      options: ["Question 6", "Question 10", "Right now, thanks to this question", "I'm still in denial"]
    },
    {
      text: "How would you explain your current situation to your past self?",
      type: "text",
      placeholder: "Your past self is judging you"
    },
    {
      text: "If every choice you've ever made led you to this exact survey, was it worth it?",
      type: "radio",
      options: ["Absolutely", "Probably not", "I refuse to acknowledge the chain of causality", "I blame my parents"]
    },
    {
      text: "Can silence be loud? Discuss.",
      type: "text",
      placeholder: "Minimum 0 words, maximum infinity"
    },
    {
      text: "What is the meaning of this survey?",
      type: "radio",
      options: ["Data collection", "Psychological torture", "Art", "There is no meaning", "The meaning is the friends we made along the way"]
    },
    {
      text: "If you stopped existing right now, would this survey continue without you?",
      type: "radio",
      options: ["Yes, it's self-sustaining", "No, I am the survey", "The survey was never real", "Please don't make me think about this"]
    },
    {
      text: "Do you ever feel like a plastic bag drifting through the wind?",
      type: "radio",
      options: ["Yes, often", "Only on Tuesdays", "I feel more like a crumpled receipt", "Is this a Katy Perry reference?"]
    },
    {
      text: "If your life had a loading screen, what would the tip say?",
      type: "text",
      placeholder: "e.g., 'Remember to breathe manually'"
    },
    {
      text: "Write a haiku about your experience with this website.",
      type: "text",
      placeholder: "5-7-5 syllable structure please"
    },
    {
      text: "What is something you've always wanted to tell a survey?",
      type: "text",
      placeholder: "The survey is listening"
    }
  ],

  meta: [
    {
      text: "Are you still doing this survey? Why?",
      type: "text",
      placeholder: "Be honest"
    },
    {
      text: "How many questions do you think you've answered?",
      type: "text",
      placeholder: "Take a guess"
    },
    {
      text: "Would you like to stop?",
      type: "radio",
      options: ["Yes", "Also yes", "Please", "I can't remember life before this survey"]
    },
    {
      text: "Did you notice the question counter says 'of 5'?",
      type: "radio",
      options: ["Yes, and I'm furious", "I just noticed now", "I stopped looking at it around question 12", "What counter?"]
    },
    {
      text: "On a scale of 1 to regret, how do you feel?",
      type: "radio",
      options: ["1", "Regret", "Beyond regret", "I have transcended feeling"]
    },
    {
      text: "Would you describe this experience as 'fun'?",
      type: "radio",
      options: ["Yes, actually", "In a twisted way", "Absolutely not", "I need to rethink my definition of fun"]
    },
    {
      text: "If this survey were a person, what would you say to them?",
      type: "text",
      placeholder: "Keep it PG-13"
    },
    {
      text: "Do you think the person who made this survey had fun?",
      type: "radio",
      options: ["Clearly yes", "Too much fun", "They need professional help", "I hope they step on a LEGO"]
    },
    {
      text: "What would you do if there were 100 more questions?",
      type: "radio",
      options: ["Complete them all", "Close the tab", "Cry", "All of the above, in that order"]
    },
    {
      text: "You're still here. That's impressive. How does that make you feel?",
      type: "radio",
      options: ["Proud", "Stubborn", "Numb", "I've forgotten what feelings are"]
    },
    {
      text: "Quick: name something that brings you joy. Don't think, just answer.",
      type: "text",
      placeholder: "If you said 'this survey', you're lying"
    },
    {
      text: "Rate your emotional state right now using only a weather metaphor.",
      type: "text",
      placeholder: "e.g., 'tornado with a chance of screaming'"
    },
    {
      text: "If you could go back in time to before you started this survey, would you still start it?",
      type: "radio",
      options: ["Yes, I'm a masochist", "No, absolutely not", "I'd warn myself", "Time travel can't fix this"]
    },
    {
      text: "This is almost over. How do you feel about that statement?",
      type: "radio",
      options: ["Relieved", "Suspicious", "I don't believe you", "You said that 20 questions ago"]
    }
  ]
};

// ============================================================
// SURVEY ENGINE
// ============================================================

class SurveyEngine {
  constructor() {
    this.internalIndex = 0;
    this.displayNumber = 1;
    this.questionQueue = [];
    this.progressPercent = 0;
    this.answeredCount = 0;
    this.skipCount = 0;
    this.penaltyQuestionsAdded = 0;
    this.maxPenaltyQuestions = randInt(4, 6);
    this.collectedResponses = []; // Only survey Q&A — no personal info
    this.sessionId = typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
    this.buildQueue();
    this.originalTotal = this.questionQueue.length;
  }

  recordAnswer(answer) {
    const q = this.getCurrentQuestion();
    if (!q || answer == null) return;
    const entry = {
      question: q.text,
      answer: typeof answer === 'string' ? answer : JSON.stringify(answer),
      type: q.type,
      order: this.internalIndex,
    };
    if (q.type === 'radio' && q.options) {
      entry.options = q.options;
    }
    this.collectedResponses.push(entry);
  }

  async submitResponses() {
    if (this.collectedResponses.length === 0) return;
    try {
      await fetch('/api/responses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: this.sessionId,
          responses: this.collectedResponses,
        }),
      });
    } catch (e) {
      // Silently fail — this is a comedy site, not mission-critical
      console.warn('Failed to submit responses:', e);
    }
  }

  buildQueue() {
    const normal = shuffle([...questionPool.normal]).slice(0, 3);
    const weird = shuffle([...questionPool.weird]).slice(0, 5);
    const existential = shuffle([...questionPool.existential]).slice(0, 6);
    const meta = shuffle([...questionPool.meta]).slice(0, 5);

    this.questionQueue = [...normal, ...weird, ...existential, ...meta];

    // The final question
    this.questionQueue.push({
      text: "Last question, we promise (for real this time): Was this worth it?",
      type: "radio",
      options: ["Yes", "No", "I need therapy"],
      isFinal: true,
    });
  }

  getCurrentQuestion() {
    return this.questionQueue[this.internalIndex];
  }

  getCurrentTier() {
    if (this.internalIndex < 3) return 'normal';
    if (this.internalIndex < 8) return 'weird';
    if (this.internalIndex < 14) return 'existential';
    return 'meta';
  }

  advance() {
    this.internalIndex++;
    this.displayNumber++;
    this.answeredCount++;

    // Progress curve:
    // Q1-Q4: Normal progress toward 100% (feels legit)
    // Q5: Overshoots clearly past the container (first gag — ~120%)
    // Q6+: Grows ~18% per question, reaches screen edge by Q9-Q10,
    //       shifting and shrinking are visible for several questions
    if (this.answeredCount <= 4) {
      this.progressPercent = this.answeredCount * 21;
    } else if (this.answeredCount === 5) {
      this.progressPercent = 120;
    } else {
      this.progressPercent = 120 + (this.answeredCount - 5) * 18;
    }

    // Check for crash point
    if (this.internalIndex === 10) {
      return { action: 'crash' };
    }

    // Check for end
    if (this.internalIndex >= this.questionQueue.length) {
      return { action: 'complete' };
    }

    return { action: 'next', question: this.getCurrentQuestion() };
  }

  handleSkip() {
    this.skipCount++;

    // Cap total penalty questions — survey must still be completable
    const remaining = this.maxPenaltyQuestions - this.penaltyQuestionsAdded;
    if (remaining > 0) {
      const extraCount = Math.min(randInt(2, 3), remaining);
      const tier = this.getCurrentTier();
      const pool = questionPool[tier];
      const extras = shuffle([...pool]).slice(0, extraCount);

      this.questionQueue.splice(this.internalIndex + 1, 0, ...extras);
      this.penaltyQuestionsAdded += extraCount;
    }

    return this.advance();
  }

  resetDisplay() {
    this.displayNumber = 1;
  }
}

// ============================================================
// UI CONTROLLER
// ============================================================

const engine = new SurveyEngine();
let currentAnswer = null;

const counterEl = document.getElementById('question-counter');
const progressFill = document.getElementById('survey-progress-fill');
const progressBar = document.getElementById('survey-progress');
const questionArea = document.getElementById('question-area');
const surveyContainer = document.getElementById('survey-container');
const nextBtn = document.getElementById('next-btn');
const skipBtn = document.getElementById('skip-btn');
const toastEl = document.getElementById('toast');
const crashOverlay = document.getElementById('crash-overlay');
const crashReload = document.getElementById('crash-reload');

function updateCounter() {
  counterEl.textContent = `Question ${engine.displayNumber} of 5`;
}

// Measure positions once before any transforms are applied
const barRect = progressBar.getBoundingClientRect();
const containerRect = surveyContainer.getBoundingClientRect();
// Fill % at which the bar hits the right edge of the viewport (step 4 trigger)
const screenEdgePct = ((window.innerWidth - barRect.left) / barRect.width) * 100;
// Max we can shift left before the container's left edge hits the viewport (with 20px margin)
const maxShift = containerRect.left - 20;

function updateProgress() {
  const pct = engine.progressPercent;
  progressFill.style.width = `${pct}%`;

  // Step 4: Only start shifting once the bar has reached the far right of the screen
  if (pct > screenEdgePct) {
    const overflow = pct - screenEdgePct;
    const shift = Math.min(overflow * 5, maxShift);
    surveyContainer.style.transform = `translateX(-${shift}px)`;

    // Step 5: Container can't go further left — start shrinking to make room
    if (shift >= maxShift) {
      const shrinkOverflow = overflow - (maxShift / 5);
      const scale = Math.max(1 - shrinkOverflow * 0.004, 0.55);
      surveyContainer.style.transform = `translateX(-${maxShift}px) scale(${scale})`;
      surveyContainer.style.transformOrigin = 'top left';
    }
  }
}

// Random style chaos for each question
const styleThemes = [
  // Normal - lull them in
  () => ({}),
  // Comic Sans nightmare
  () => ({ fontFamily: "'Comic Sans MS', cursive", background: '#fff0f5', borderRadius: '0', border: '3px dashed hotpink' }),
  // ALL CAPS aggressive
  () => ({ textTransform: 'uppercase', background: '#fff3e0', letterSpacing: '2px', fontWeight: 'bold' }),
  // Tiny text
  () => ({ fontSize: '0.7rem' }),
  // Monospace hacker — text nearly invisible, tap question to reveal
  () => { questionArea.classList.add('theme-hacker'); return { fontFamily: "'Courier New', monospace", background: '#1a1a1a', border: '1px solid #00ff41', borderRadius: '0' }; },
  // Center everything with huge padding
  () => ({ textAlign: 'center', padding: '40px 20px' }),
  // Right-aligned (why?)
  () => ({ textAlign: 'right' }),
  // Serif formal
  () => ({ fontFamily: "'Times New Roman', serif", fontStyle: 'italic', background: '#fffff0', border: '2px solid #8B4513' }),
  // Neon chaos
  () => ({ background: '#ff00ff', color: '#ffff00', fontFamily: "'Comic Sans MS', cursive", border: '4px solid #00ffff' }),
  // Extremely wide letter spacing
  () => ({ letterSpacing: '6px', fontSize: '0.85rem' }),
];

// One-off special styles at specific questions (not random)
const specialStyles = {
  9: () => ({ transform: 'rotate(-1.5deg)' }),   // Crooked — one time only
  14: () => ({ transform: 'rotate(180deg)' }),    // Upside down — one time only, later
};

function applyQuestionStyle() {
  // First 3 questions are normal, then chaos begins
  if (engine.internalIndex < 3) return;

  // Check for one-off special style first
  if (specialStyles[engine.internalIndex]) {
    const styles = specialStyles[engine.internalIndex]();
    Object.assign(questionArea.style, styles);
    return;
  }

  const theme = pick(styleThemes);
  const styles = theme();

  Object.assign(questionArea.style, styles);
}

function resetQuestionStyle() {
  questionArea.removeAttribute('style');
  questionArea.classList.remove('theme-hacker', 'revealed');
}

function renderQuestion(question) {
  questionArea.innerHTML = '';
  currentAnswer = null;
  nextBtn.disabled = true;
  resetQuestionStyle();
  applyQuestionStyle();

  const textEl = document.createElement('p');
  textEl.className = 'question-text';
  textEl.textContent = question.text;
  questionArea.appendChild(textEl);

  if (question.type === 'radio') {
    const group = document.createElement('div');
    group.className = 'radio-group';
    const name = `q_${engine.internalIndex}`;

    question.options.forEach((opt, i) => {
      const wrapper = document.createElement('div');
      wrapper.className = 'radio-option';

      const input = document.createElement('input');
      input.type = 'radio';
      input.name = name;
      input.id = `${name}_${i}`;
      input.value = opt;

      const label = document.createElement('label');
      label.htmlFor = input.id;
      label.textContent = opt;

      input.addEventListener('change', () => {
        currentAnswer = opt;
        nextBtn.disabled = false;

        // 20% chance: after 1.5s, switch to a different option
        if (chance(0.2)) {
          setTimeout(() => {
            const others = [...group.querySelectorAll('input[type="radio"]')].filter(r => r !== input);
            if (others.length > 0) {
              const other = pick(others);
              other.checked = true;
              currentAnswer = other.value;
            }
          }, 1500);
        }
      });

      // Also allow clicking the wrapper to select
      wrapper.addEventListener('click', () => {
        input.checked = true;
        input.dispatchEvent(new Event('change'));
      });

      wrapper.appendChild(input);
      wrapper.appendChild(label);
      group.appendChild(wrapper);
    });

    questionArea.appendChild(group);

  } else if (question.type === 'text') {
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'survey-text-input';
    input.placeholder = question.placeholder || 'Type your answer...';

    input.addEventListener('input', () => {
      currentAnswer = input.value;
      nextBtn.disabled = input.value.trim().length === 0;
    });

    questionArea.appendChild(input);

  } else if (question.type === 'checkbox') {
    const group = document.createElement('div');
    group.className = 'checkbox-group';

    question.options.forEach((opt, i) => {
      const wrapper = document.createElement('div');
      wrapper.className = 'checkbox-option';

      const input = document.createElement('input');
      input.type = 'checkbox';
      input.id = `cb_${engine.internalIndex}_${i}`;
      input.value = opt;

      const label = document.createElement('label');
      label.htmlFor = input.id;
      label.textContent = opt;

      input.addEventListener('change', () => {
        const checked = [...group.querySelectorAll('input:checked')];
        currentAnswer = checked.map(c => c.value);
        nextBtn.disabled = checked.length === 0;

        // 20% chance: deselect a different checkbox after 1.5s
        if (input.checked && chance(0.2)) {
          setTimeout(() => {
            const others = checked.filter(c => c !== input);
            if (others.length > 0) {
              pick(others).checked = false;
            }
          }, 1500);
        }
      });

      wrapper.appendChild(input);
      wrapper.appendChild(label);
      group.appendChild(wrapper);
    });

    questionArea.appendChild(group);
  }
}

function showToast(message, duration = 3000) {
  toastEl.textContent = message;
  toastEl.classList.remove('hidden');

  setTimeout(() => {
    toastEl.classList.add('hidden');
  }, duration);
}

async function showCrash() {
  crashOverlay.classList.remove('hidden');

  return new Promise((resolve) => {
    crashReload.addEventListener('click', () => {
      crashOverlay.classList.add('hidden');
      engine.resetDisplay();
      resolve();
    }, { once: true });
  });
}

async function showAccountDeleted() {
  const container = document.getElementById('survey-container');
  const totalAnswered = engine.answeredCount;

  // Almost all answers are "incorrect" — only 0-2 correct, for comedy
  const correctCount = randInt(0, 2);
  const incorrectCount = totalAnswered - correctCount;

  // Penalty questions actually added from skipping
  const penaltyQuestions = engine.penaltyQuestionsAdded;

  container.innerHTML = `
    <div id="deleted-screen">
      <h2>Survey Complete!</h2>
      <p class="deleted-processing">Processing your responses...</p>
      <div class="deleted-spinner"></div>
    </div>
  `;

  await sleep(3000);

  container.querySelector('.deleted-processing').textContent = 'Grading your answers...';

  await sleep(2000);

  const penaltyHtml = penaltyQuestions > 0 ? `
    <p class="deleted-penalty">Penalty questions (skipping): <strong>+${penaltyQuestions}</strong></p>
  ` : '';

  container.innerHTML = `
    <div id="deleted-screen">
      <h2>Results</h2>
      <div class="deleted-results">
        <p>Total questions answered: <strong>${totalAnswered}</strong></p>
        <p>Correct answers: <strong>${correctCount}</strong></p>
        <p class="deleted-incorrect">Incorrect answers: <strong>${incorrectCount}</strong></p>
        ${penaltyHtml}
      </div>
      <div class="deleted-verdict">
        <p class="deleted-fail">SURVEY FAILED</p>
        <p>Our quality assurance policy requires a 100% accuracy rate on all survey responses.</p>
        <p>You answered ${incorrectCount} out of ${totalAnswered} questions incorrectly.</p>
        <p style="margin-top: 15px; font-style: italic; color: #888;">Yes, we are aware this is a survey and surveys don't have correct answers. Our policy disagrees.</p>
      </div>
      <div class="deleted-consequence">
        <p>As a result, your account has been <strong>permanently deleted</strong>.</p>
        <p>All registration data has been shredded, burned, and scattered across three continents.</p>
        <p>We wish you the best in your future endeavors.</p>
      </div>
      <div class="deleted-buttons">
        <button id="start-over-btn">Start Over</button>
        <button id="see-results-btn">See How Other Robots Answered</button>
      </div>
    </div>
  `;

  document.getElementById('start-over-btn').addEventListener('click', () => {
    window.location.href = '/';
  });

  document.getElementById('see-results-btn').addEventListener('click', () => {
    window.location.href = '/results/';
  });
}

function handleComplete() {
  // Submit responses in background (fire and forget)
  engine.submitResponses();
  showAccountDeleted();
}

function handleNext() {
  engine.recordAnswer(currentAnswer);
  const result = engine.advance();

  if (result.action === 'crash') {
    showCrash().then(() => {
      updateCounter();
      updateProgress();
      const q = engine.getCurrentQuestion();
      if (q) renderQuestion(q);
    });
    return;
  }

  if (result.action === 'complete') {
    handleComplete();
    return;
  }

  updateCounter();
  updateProgress();
  renderQuestion(result.question);
}

function handleSkip() {
  showToast('Your skip has been noted. Additional questions have been added for quality assurance.', 4000);

  const result = engine.handleSkip();

  if (result.action === 'crash') {
    showCrash().then(() => {
      updateCounter();
      updateProgress();
      const q = engine.getCurrentQuestion();
      if (q) renderQuestion(q);
    });
    return;
  }

  if (result.action === 'complete') {
    handleComplete();
    return;
  }

  updateCounter();
  updateProgress();
  renderQuestion(result.question);
}

// ---- Event listeners ----
nextBtn.addEventListener('click', handleNext);
skipBtn.addEventListener('click', handleSkip);

// Tap the question text to reveal hacker-theme hidden text
questionArea.addEventListener('click', (e) => {
  if (!questionArea.classList.contains('theme-hacker')) return;
  // Only toggle when tapping the question text itself, not radio/checkbox inputs
  if (e.target.closest('.question-text') || e.target === questionArea) {
    questionArea.classList.toggle('revealed');
  }
});

// ---- Initialize ----
updateCounter();
updateProgress();
renderQuestion(engine.getCurrentQuestion());
