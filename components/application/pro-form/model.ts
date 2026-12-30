export type FieldErrors = Record<string, string>;
export type FormErrors = { fields?: FieldErrors; message?: string };
export type FormResult = void | FormErrors;
export type FormHandler<T> = (values: T, signal: AbortSignal) => FormResult | Promise<FormResult>;

export function hasErrors(result: FormResult): result is FormErrors {
  return !!result && (!!result.message || Object.values(result.fields ?? {}).some(Boolean));
}

// Form values are immutable records. Do not confuse false, zero and an empty field.
export function sameValues(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  if (!a || !b || typeof a !== "object" || typeof b !== "object" || Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
  if (!Array.isArray(a) && Object.getPrototypeOf(a) !== Object.prototype) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every(key => Object.hasOwn(b, key) &&
    sameValues(Reflect.get(a, key), Reflect.get(b, key)));
}

export async function submitValues<T>(values: T, signal: AbortSignal, validators: Map<string, () => string | undefined>,
  validate: FormHandler<T> | undefined, save: FormHandler<T>): Promise<FormResult> {
  const fields: FieldErrors = Object.create(null);
  for (const [name, check] of validators) {
    const error = check();
    if (error) fields[name] = error;
  }
  if (Object.keys(fields).length) return { fields };
  signal.throwIfAborted();
  const result = await validate?.(values, signal);
  signal.throwIfAborted();
  if (hasErrors(result)) return result;
  return save(values, signal);
}

export function omitErrors(fields: FieldErrors, names: string[]) {
  return Object.fromEntries(Object.entries(fields).filter(([key]) =>
    !names.some(name => key === name || key.startsWith(name + "."))));
}
