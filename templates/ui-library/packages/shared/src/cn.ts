import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Joins class names; on conflict the last Tailwind class wins. */
export const cn = (...inputs: Array<ClassValue>): string => twMerge(clsx(inputs));
