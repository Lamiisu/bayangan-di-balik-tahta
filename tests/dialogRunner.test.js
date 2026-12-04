import { describe, it, expect } from 'vitest';
import { createRunner } from '../src/systems/dialogRunner.js';

const simple = { id: 't', lines: [{ speaker: 'A', text: '1' }, { speaker: 'A', text: '2' }, { speaker: 'A', text: '3' }] };
const withChoice = {
  id: 'c',
  lines: [
    { speaker: 'A', text: 'tanya' },
    {
      speaker: 'RORO', text: 'pilih',
      choices: [
        { text: 'aman', effect: { kecurigaan: 0 } },
        { text: 'bahaya', effect: { kecurigaan: 40 }, reply: [{ speaker: 'A', text: 'hmm?' }] },
      ],
    },
    { speaker: 'A', text: 'selesai' },
  ],
};

describe('dialogRunner', () => {
  it('melewati 3 baris lalu selesai', () => {
    const r = createRunner(simple);
    expect(r.current().text).toBe('1');
    expect(r.advance()).toBe('line');
    expect(r.advance()).toBe('line');
    expect(r.current().text).toBe('3');
    expect(r.advance()).toBe('done');
    expect(r.isDone()).toBe(true);
  });

  it('advance tidak melewati baris pilihan', () => {
    const r = createRunner(withChoice);
    r.advance();
    expect(r.advance()).toBe('choice');
    expect(r.advance()).toBe('choice');
    expect(r.current().text).toBe('pilih');
  });

  it('choose mengembalikan efek dan menyisipkan balasan', () => {
    const r = createRunner(withChoice);
    r.advance();
    const { effect } = r.choose(1);
    expect(effect).toEqual({ kecurigaan: 40 });
    expect(r.current().text).toBe('hmm?');
    r.advance();
    expect(r.current().text).toBe('selesai');
  });

  it('choose di baris biasa tidak melakukan apa-apa', () => {
    const r = createRunner(simple);
    expect(r.choose(0)).toEqual({ effect: null });
    expect(r.current().text).toBe('1');
  });

  it('dialog kosong langsung selesai', () => {
    expect(createRunner({ id: 'x', lines: [] }).isDone()).toBe(true);
  });
});
