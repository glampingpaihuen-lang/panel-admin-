import { Fragment } from 'react';

/**
 * Texto con énfasis: lo que va *entre asteriscos* se muestra en cursiva dorada.
 * Ej.: "Bienvenido a tu *refugio*".
 */
export type Token = { t: string; em: boolean };

export function tokens(text: string): Token[] {
  const out: Token[] = [];
  (text || '').split(/(\*[^*]+\*)/g).forEach((part) => {
    if (!part) return;
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) out.push({ t: part.slice(1, -1), em: true });
    else out.push({ t: part, em: false });
  });
  return out;
}

export const plain = (text: string) => (text || '').replace(/\*/g, '');

export function Rich({ text }: { text: string }) {
  return (
    <>
      {tokens(text).map((k, i) => (k.em ? <em key={i}>{k.t}</em> : <Fragment key={i}>{k.t}</Fragment>))}
    </>
  );
}
