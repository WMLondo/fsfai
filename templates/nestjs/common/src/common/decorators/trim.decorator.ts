import { Transform } from 'class-transformer';

/** Quita los espacios de los extremos de un string antes de validar. Otros valores pasan igual. */
export function Trim(): PropertyDecorator {
  return Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value));
}
