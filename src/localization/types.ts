import type { uk } from './uk';

type Translate<T> = T extends string ? string : T extends (...args: infer A) => string ? (...args: A) => string : T extends readonly string[] ? readonly string[] : { readonly [K in keyof T]: Translate<T[K]> };

export type Translations = Translate<typeof uk>;
export type Language = 'uk' | 'en';
