/** Speed and accuracy, as in typeforge-ai/frontend/src/lib/utils.ts. One word is five characters. */
export function wordsPerMinute(correctChars: number, seconds: number): number {
  if (seconds <= 0) return 0;
  return Math.round(correctChars / 5 / (seconds / 60));
}

export function accuracy(correctChars: number, typedChars: number): number {
  if (typedChars === 0) return 100;
  return Math.round((correctChars / typedChars) * 1000) / 10;
}

export function countCorrect(typed: string, target: string): number {
  let correct = 0;
  for (let index = 0; index < typed.length; index += 1) {
    if (typed[index] === target[index]) correct += 1;
  }
  return correct;
}
