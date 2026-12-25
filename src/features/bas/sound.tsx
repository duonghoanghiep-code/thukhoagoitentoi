import { useSyncExternalStore } from 'react';
import { playNote } from './piano';
import { read, write } from './store';
import { Tool } from './ui';

/* Một công tắc chung cho mọi chỗ gõ chữ trong BAS. */
const KEY = 'bas2:sound';
let on = read(KEY, false);
const listeners = new Set<() => void>();

const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => void listeners.delete(f);
};
export const useSound = () => useSyncExternalStore(subscribe, () => on);

export function SoundToggle({ onToggle }: { onToggle?: () => void }) {
  const sound = useSound();
  return (
    <Tool
      label="Âm thanh"
      pressed={sound}
      onClick={() => {
        on = !on;
        write(KEY, on);
        listeners.forEach((f) => f());
        onToggle?.();
      }}
    >
      <path d="M6.5 13.5V4l8-1.5v9.5" />
      <circle cx="4.7" cy="13.5" r="1.8" />
      <circle cx="12.7" cy="12" r="1.8" />
    </Tool>
  );
}

/** Mỗi chữ mới gõ là một nốt, như phần học thuộc. Không báo đúng sai. Xóa và dấu cách thì im. */
export function playTyping(before: string, el: HTMLInputElement | HTMLTextAreaElement) {
  if (!on || el.value.length <= before.length) return;
  const typed = el.value.slice(0, el.selectionStart ?? el.value.length);
  const word = /[\p{L}\p{N}]+$/u.exec(typed)?.[0];
  if (word) playNote(typed.trim().split(/\s+/).length - 1, [...word].length - 1);
}
