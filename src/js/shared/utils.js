/** Returns true with the given probability (0-1). */
export function chance(probability) {
  return Math.random() < probability;
}

/** Returns a random integer between min (inclusive) and max (inclusive). */
export function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** Promise-based delay. */
export function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/** Pick a random item from an array. */
export function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Shuffle an array in place (Fisher-Yates). */
export function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
