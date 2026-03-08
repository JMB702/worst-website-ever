/**
 * Seeds 10 realistic survey sessions with varied, human-like responses.
 * Run: node scripts/seed-data.js
 */

const API = process.env.API_URL || 'http://localhost:3001';

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---- Question pools (mirrored from endless-survey.js) ----

const questionPool = {
  normal: [
    { text: "How did you hear about us?", type: "radio", options: ["Google", "A friend", "Billboard on the Moon", "A dream", "I didn't. You found me."] },
    { text: "How satisfied are you with your experience so far?", type: "radio", options: ["Very satisfied", "Satisfied", "Neutral", "Dissatisfied", "Why are you doing this to me"] },
    { text: "How often do you use the internet?", type: "radio", options: ["Constantly", "Often", "Sometimes", "Rarely", "I'm using it right now, isn't that obvious?"] },
    { text: "What device are you currently using?", type: "radio", options: ["Desktop computer", "Laptop", "Phone", "Tablet", "Smart fridge", "I'm not sure anymore"] },
    { text: "What is your preferred method of communication?", type: "radio", options: ["Email", "Phone call", "Text message", "Carrier pigeon", "Telepathy"] },
    { text: "How would you rate our registration process?", type: "radio", options: ["Smooth and easy", "Minor issues", "Frustrating", "A waking nightmare", "I have filed a complaint with the UN"] },
    { text: "Would you recommend this website to a friend?", type: "radio", options: ["Definitely", "Probably", "Maybe", "No", "I would recommend it to an enemy"] },
    { text: "What is your current mood?", type: "radio", options: ["Happy", "Content", "Neutral", "Annoyed", "Questioning my life choices"] },
    { text: "How likely are you to return to this website?", type: "radio", options: ["Very likely", "Likely", "Unlikely", "Never", "I can't seem to leave"] },
    { text: "What browser are you using?", type: "radio", options: ["Chrome", "Firefox", "Safari", "Edge", "A browser I'm too embarrassed to name"] },
    { text: "Please rate the visual design of this website.", type: "radio", options: ["Beautiful", "Acceptable", "Needs improvement", "My eyes hurt", "I've seen better design in a ransom note"] },
    { text: "How many hours per day do you spend online?", type: "radio", options: ["1-2 hours", "3-5 hours", "6-8 hours", "Too many", "Define 'online'"] },
  ],
  weird: [
    { text: "On a scale of 1 to 7, how would you rate the concept of stairs?", type: "radio", options: ["1", "2", "3", "4", "5", "6", "7", "Stairs aren't real"] },
    { text: "Which of these shapes best describes your personality on a Tuesday?", type: "radio", options: ["Triangle", "Disappointed hexagon", "Rhombus with anxiety", "None — I'm more of a Wednesday person"] },
    { text: "If you could be any kitchen appliance, which would you choose?", type: "radio", options: ["Toaster", "Blender", "Microwave", "The garbage disposal", "I'd rather not say"] },
    { text: "How many pigeons have you seen today?", type: "text", placeholder: "Please be as accurate as possible" },
    { text: "Do you agree that the letter 'Q' is overrated?", type: "radio", options: ["Strongly agree", "Agree", "Q is perfectly rated", "Q is underrated", "I refuse to have an opinion about letters"] },
    { text: "Which direction is best?", type: "radio", options: ["North", "South", "East", "West", "Diagonal", "Inward"] },
    { text: "Please select your spirit vegetable.", type: "radio", options: ["Broccoli", "Potato (standard)", "Potato (sweet)", "Artichoke", "I am spiritually incompatible with vegetables"] },
    { text: "How do you feel about the word 'moist'?", type: "radio", options: ["It's fine", "Mildly uncomfortable", "Deeply unsettled", "I just shuddered", "It's actually my favorite word"] },
    { text: "If your left elbow could talk, what would it complain about?", type: "text", placeholder: "Take your time with this one" },
    { text: "What is the correct amount of time to microwave a glass of water?", type: "radio", options: ["30 seconds", "1 minute", "Until it screams", "Water shouldn't be microwaved", "This is a trick question"] },
    { text: "Rate your confidence in your ability to fight a single goose.", type: "radio", options: ["Very confident", "Somewhat confident", "Not confident", "The goose would win", "I don't want to talk about it"] },
    { text: "Which of the following is the best number?", type: "radio", options: ["7", "42", "π", "The number between 6 and 7 that no one talks about", "Numbers are a social construct"] },
    { text: "How many windows are in your home?", type: "text", placeholder: "Guessing is acceptable" },
    { text: "What is the worst day of the week?", type: "radio", options: ["Monday", "Tuesday", "Wednesday (it's suspicious)", "Somehow Thursday", "Every day is the worst"] },
    { text: "If gravity stopped working for 5 seconds, what would you grab?", type: "text", placeholder: "Think carefully" },
    { text: "Please rank the following: sock, lamp, cheese, regret.", type: "text", placeholder: "From best to worst" },
    { text: "Do you believe in the existence of a 'perfect' sandwich?", type: "radio", options: ["Yes, and I've had it", "Yes, but I've never found it", "No, perfection is an illusion", "I'm allergic to hope"] },
    { text: "What sound does the color purple make?", type: "text", placeholder: "Onomatopoeia encouraged" },
  ],
  existential: [
    { text: "If your password were a feeling, what color would it smell like?", type: "text" },
    { text: "Do you think this survey is aware that it exists?", type: "radio", options: ["Yes", "No", "I'd rather not think about it", "The survey is thinking about you too"] },
    { text: "If you had to explain the internet to a medieval peasant, where would you start?", type: "text" },
    { text: "Is a hot dog a sandwich? Please justify your answer.", type: "text" },
    { text: "What percentage of your thoughts are useful?", type: "radio", options: ["0-10%", "11-30%", "31-50%", "I've never had a useful thought", "Define 'useful'"] },
    { text: "If you could ask the universe one question, would you waste it on this survey?", type: "radio", options: ["I already did", "No, I'd ask something profound", "Wait, was THAT the question?", "I want to speak to the universe's manager"] },
    { text: "Describe the taste of disappointment.", type: "text" },
    { text: "If time is a flat circle, what shape is Thursday?", type: "text" },
    { text: "At what point did you realize this survey wasn't going to end?", type: "radio", options: ["Question 6", "Question 10", "Right now, thanks to this question", "I'm still in denial"] },
    { text: "How would you explain your current situation to your past self?", type: "text" },
    { text: "If every choice you've ever made led you to this exact survey, was it worth it?", type: "radio", options: ["Absolutely", "Probably not", "I refuse to acknowledge the chain of causality", "I blame my parents"] },
    { text: "Can silence be loud? Discuss.", type: "text" },
    { text: "What is the meaning of this survey?", type: "radio", options: ["Data collection", "Psychological torture", "Art", "There is no meaning", "The meaning is the friends we made along the way"] },
    { text: "If you stopped existing right now, would this survey continue without you?", type: "radio", options: ["Yes, it's self-sustaining", "No, I am the survey", "The survey was never real", "Please don't make me think about this"] },
    { text: "Do you ever feel like a plastic bag drifting through the wind?", type: "radio", options: ["Yes, often", "Only on Tuesdays", "I feel more like a crumpled receipt", "Is this a Katy Perry reference?"] },
    { text: "If your life had a loading screen, what would the tip say?", type: "text" },
    { text: "Write a haiku about your experience with this website.", type: "text" },
    { text: "What is something you've always wanted to tell a survey?", type: "text" },
  ],
  meta: [
    { text: "Are you still doing this survey? Why?", type: "text" },
    { text: "How many questions do you think you've answered?", type: "text" },
    { text: "Would you like to stop?", type: "radio", options: ["Yes", "Also yes", "Please", "I can't remember life before this survey"] },
    { text: "Did you notice the question counter says 'of 5'?", type: "radio", options: ["Yes, and I'm furious", "I just noticed now", "I stopped looking at it around question 12", "What counter?"] },
    { text: "On a scale of 1 to regret, how do you feel?", type: "radio", options: ["1", "Regret", "Beyond regret", "I have transcended feeling"] },
    { text: "Would you describe this experience as 'fun'?", type: "radio", options: ["Yes, actually", "In a twisted way", "Absolutely not", "I need to rethink my definition of fun"] },
    { text: "If this survey were a person, what would you say to them?", type: "text" },
    { text: "Do you think the person who made this survey had fun?", type: "radio", options: ["Clearly yes", "Too much fun", "They need professional help", "I hope they step on a LEGO"] },
    { text: "What would you do if there were 100 more questions?", type: "radio", options: ["Complete them all", "Close the tab", "Cry", "All of the above, in that order"] },
    { text: "You're still here. That's impressive. How does that make you feel?", type: "radio", options: ["Proud", "Stubborn", "Numb", "I've forgotten what feelings are"] },
    { text: "Quick: name something that brings you joy. Don't think, just answer.", type: "text" },
    { text: "Rate your emotional state right now using only a weather metaphor.", type: "text" },
    { text: "If you could go back in time to before you started this survey, would you still start it?", type: "radio", options: ["Yes, I'm a masochist", "No, absolutely not", "I'd warn myself", "Time travel can't fix this"] },
    { text: "This is almost over. How do you feel about that statement?", type: "radio", options: ["Relieved", "Suspicious", "I don't believe you", "You said that 20 questions ago"] },
  ]
};

const finalQuestion = {
  text: "Last question, we promise (for real this time): Was this worth it?",
  type: "radio",
  options: ["Yes", "No", "I need therapy"],
};

// ---- Text answer pools ----

const textAnswers = {
  'pigeons': ['none', '0', '3', 'like 4 I think', 'about 12', 'too many to count', 'none but I saw a crow', 'I lost count after 7', '2', 'honestly I stopped counting', 'zero', 'noen', '5 or 6', 'does a seagull count'],
  'elbow': ['the other elbow gets all the attention', 'it never gets moisturized', 'being bent all day', 'nobody asks how the elbow is doing', 'desk fatigue', 'the cold weather', 'carrying heavy bags', 'leaning on hard surfaces', 'it would just sigh'],
  'windows': ['6', '8', '12', '4', 'does a skylight count?', '7 I think', '10', '3', '5', '9', 'too many to heat in winter'],
  'gravity': ['my phone', 'the cat', 'my coffee mug', 'the ceiling', 'my dignity', 'my keys', 'I would just float and accept it', 'the ground', 'my laptop', 'anything not nailed down', 'the dog'],
  'rank': ['cheese, lamp, sock, regret', 'lamp, cheese, regret, sock', 'sock, cheese, lamp, regret', 'regret, cheese, sock, lamp', 'cheese, sock, regret, lamp', 'cheese is clearly first', 'lamp sock cheese regret', 'all equally meaningless'],
  'purple': ['vwooom', 'a deep hum', 'bzzzzz', 'whoooosh', 'a bassoon', 'splorp', 'mmmmm', 'it doesnt make a sound it vibrates', 'like velvet feels', 'blurple'],
  'password': ['anxious blue that smells like rain', 'green nostalgia', 'burnt orange melancholy', 'confused yellow', 'purple dread', 'warm grey comfort', 'the color of static', 'it smells like Tuesday'],
  'internet': ['cats', 'a really big library that argues with itself', 'so theres this series of tubes', 'magic paper that talks back', 'witchcraft but with steps', 'imagine shouting into a void', 'start with fire then electricity then despair', 'I honestly wouldnt know where to begin'],
  'hot dog': ['yes and I will die on this hill', 'no it is its own thing', 'technically yes but spiritually no', 'a hot dog is a taco', 'yes bread plus filling equals sandwich', 'no because the bread is connected', 'this question has haunted me for years', 'it depends on the orientation of the bun'],
  'disappointment': ['lukewarm coffee', 'like a stale cracker', 'room temperature tap water', 'diet soda', 'unseasoned chicken', 'burnt toast', 'flat beer', 'like nothing which is the worst part', 'gas station sushi', 'wet cardboard'],
  'flat circle': ['a reluctant pentagon', 'an anxious trapezoid', 'a parallelogram obviously', 'a squished oval', 'Thursday is shapeless', 'a wobbly square', 'a dodecahedron', 'Thursday is a triangle trying to be a circle'],
  'past self': ['dont click that link', 'run', 'just walk away from the computer', 'it gets weirder but you cant stop', 'invest in bitcoin then sell', 'do not sign up for this website', 'you will question your life choices', 'youre filling out a survey that wont end'],
  'silence': ['yes 3am silence hits different', 'absolutely have you been in a library', 'the silence after we need to talk', 'silence is just noise holding its breath', 'yes especially when left on read', 'yes the loudest kind'],
  'loading': ['remember to breathe manually', 'you chose this', 'error motivation not found', 'have you tried turning yourself off and on again', 'loading personality 12 percent', 'tip close this tab', 'estimated time remaining unclear', 'fun fact you could be doing anything else'],
  'haiku': ['clicking endlessly the survey never does end my soul has left me', 'questions keep coming I forgot what day it is please make it stop now', 'website from below each click a new fresh torment worth it probably not', 'five seven then five counting syllables is hard wait is this one right'],
  'tell a survey': ['you dont define me', 'please stop', 'I both hate and admire you', 'Ive been lying this whole time', 'we need boundaries', 'I never finish you', 'youre not as anonymous as you think', 'your questions are weird and I respect that'],
  'still doing': ['stubbornness', 'sunk cost fallacy', 'I want to see the end', 'spite', 'honestly I dont know', 'because I started so I have to finish', 'I have nothing better to do', 'my therapist would have thoughts about this'],
  'how many questions': ['like 30?', 'at least 15', 'too many', 'I lost count at 8', 'more than 5 thats for sure', 'about 20', 'genuinely no idea', 'feels like 100', 'somewhere between 10 and a million'],
  'person': ['why are you like this', 'I respect the hustle', 'please seek help', 'youre chaotic and I appreciate it', 'we need to have a conversation', 'you need therapy more than I do', 'Id ask if theyre okay', 'I would simply walk away'],
  'joy': ['my dog', 'coffee', 'naps', 'cheese', 'music', 'sunlight', 'sleep', 'rain', 'finishing things', 'when websites actually work', 'my cat', 'pizza'],
  'weather': ['partly cloudy with increasing regret', 'tornado with a chance of screaming', 'fog just fog', 'drizzle of confusion', 'overcast with existential dread', 'sunny with a chance of why', 'emotional humidity at 100 percent', 'hurricane of mild inconvenience'],
};
const genericAnswers = ['I have no idea', '42', 'sure why not', 'the answer is always cheese', 'depends on the day', 'I plead the fifth', 'my brain hurts', 'next question please', 'this is a weird question', 'I refuse to answer seriously'];

function getTextAnswer(questionText) {
  const q = questionText.toLowerCase();
  for (const [key, pool] of Object.entries(textAnswers)) {
    if (q.includes(key)) return pick(pool);
  }
  return pick(genericAnswers);
}

function getRadioAnswer(options) {
  // Weight toward later (funnier) options slightly
  const weights = options.map((_, i) => 1 + i * 0.3);
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < options.length; i++) {
    r -= weights[i];
    if (r <= 0) return options[i];
  }
  return options[options.length - 1];
}

// ---- Build a simulated survey session ----

function buildSession() {
  const normal = shuffle(questionPool.normal).slice(0, 3);
  const weird = shuffle(questionPool.weird).slice(0, 5);
  const existential = shuffle(questionPool.existential).slice(0, 6);
  const meta = shuffle(questionPool.meta).slice(0, 5);
  const queue = [...normal, ...weird, ...existential, ...meta, finalQuestion];

  const sessionId = crypto.randomUUID();
  const responses = [];

  queue.forEach((q, index) => {
    const entry = {
      question: q.text,
      type: q.type,
      order: index,
    };

    if (q.type === 'radio') {
      entry.answer = getRadioAnswer(q.options);
      entry.options = q.options;
    } else {
      entry.answer = getTextAnswer(q.text);
    }

    responses.push(entry);
  });

  return { sessionId, responses };
}

// ---- Submit sessions ----

async function main() {
  const count = 10;
  console.log(`Seeding ${count} survey sessions...`);

  for (let i = 0; i < count; i++) {
    const session = buildSession();
    const res = await fetch(`${API}/api/responses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(session),
    });
    const data = await res.json();
    console.log(`  Session ${i + 1}: ${data.saved} responses saved`);
  }

  // Check total
  const results = await fetch(`${API}/api/results`);
  const data = await results.json();
  console.log(`\nDone! Total sessions now: ${data.totalSessions}`);
  console.log(`Total questions tracked: ${data.questions.length}`);
}

main().catch(console.error);
