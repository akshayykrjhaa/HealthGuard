/** Whole-ad checks run for every match, so the answer for the current ad is kept. */
export function rememberLast(test: (text: string) => boolean): (text: string) => boolean {
  let last: { text: string; answer: boolean } | undefined;
  return (text) => {
    if (last?.text !== text) last = { text, answer: test(text) };
    return last.answer;
  };
}
