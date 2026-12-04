// Menjalankan satu dialog baris demi baris. Tidak tahu apa-apa soal Phaser.
export const createRunner = (dialog) => {
  const lines = [...(dialog?.lines ?? [])];
  let index = 0;

  const current = () => lines[index] ?? null;
  const isDone = () => index >= lines.length;
  const waitingChoice = () => Boolean(current()?.choices?.length);

  return {
    current,
    isDone,
    waitingChoice,
    advance() {
      if (isDone()) return 'done';
      if (waitingChoice()) return 'choice';
      index += 1;
      return isDone() ? 'done' : 'line';
    },
    choose(choiceIndex) {
      const line = current();
      const choice = line?.choices?.[choiceIndex];
      if (!choice) return { effect: null };
      lines.splice(index + 1, 0, ...(choice.reply ?? []));
      index += 1;
      return { effect: choice.effect ?? null };
    },
  };
};
