import { atom } from "jotai";

export const postsPageAtom = atom(1);
export const postsSearchAtom = atom("");
export const selectedCategoryAtom = atom<string | null>(null);
export const selectedTagAtom = atom<string | null>(null);
