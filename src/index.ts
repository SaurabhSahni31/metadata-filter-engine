export type Value = string | number | boolean;
export type Rule = {
    key: string;
    defaultValues?: readonly Value[];
    allowedValues?: readonly Value[];
};
export type Filters = Readonly<Record<string, readonly Value[]>>;
export type StorageLike = {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
    removeItem(key: string): void;
};
const safeKey = (key: string) => !!key && !['__proto__', 'constructor', 'prototype'].includes(key);
function valid(value: unknown): value is Value { return typeof value === 'string' || typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value)); }
export function createFilterEngine(rules: readonly Rule[], scope: string, storage?: StorageLike) {
    const config = new Map<string, Rule>();
    for (const rule of rules) {
        if (!safeKey(rule.key) || config.has(rule.key))
            throw new Error(`Invalid or duplicate filter key: ${rule.key}`);
        config.set(rule.key, { ...rule, allowedValues: rule.allowedValues?.slice(), defaultValues: rule.defaultValues?.slice() });
    }
    const storageKey = `metadata-filters:v1:${encodeURIComponent(scope)}`;
    const sanitize = (key: string, values: unknown): Value[] => { const rule = config.get(key); if (!rule || !Array.isArray(values))
        return []; return [...new Set(values.filter((v): v is Value => valid(v) && (!rule.allowedValues || rule.allowedValues.includes(v))))]; };
    const defaults = (): Filters => Object.fromEntries([...config].map(([key, rule]) => [key, sanitize(key, rule.defaultValues)]).filter(([, v]) => v.length));
    const normalize = (input: unknown): Filters => { if (!input || typeof input !== 'object' || Array.isArray(input))
        return defaults(); const record = input as Record<string, unknown>; return Object.fromEntries([...config].flatMap(([key, rule]) => { const values = sanitize(key, Object.hasOwn(record, key) ? record[key] : rule.defaultValues); return values.length ? [[key, values]] : []; })); };
    const load = (): Filters => { try {
        const raw = storage?.getItem(storageKey);
        return raw ? normalize(JSON.parse(raw)) : defaults();
    }
    catch {
        return defaults();
    } };
    const save = (filters: Filters): Filters => { const normalized = normalize(Object.fromEntries([...config.keys()].map(key => [key, filters[key] ?? []]))); try {
        storage?.setItem(storageKey, JSON.stringify(Object.fromEntries([...config.keys()].map(key => [key, normalized[key] ?? []]))));
    }
    catch { /* storage unavailable: return valid in-memory state */ } return normalized; };
    const update = (filters: Filters, key: string, values: readonly Value[]): Filters => { if (!config.has(key))
        throw new Error(`Unknown filter: ${key}`); return save({ ...Object.fromEntries([...config.keys()].map(k => [k, filters[k] ?? []])), [key]: values }); };
    const clearAll = (): Filters => save(defaults());
    const reset = (): Filters => { try {
        storage?.removeItem(storageKey);
    }
    catch { /* storage unavailable */ } return defaults(); };
    const matches = (record: Record<string, unknown>, filters: Filters): boolean => Object.entries(filters).every(([key, values]) => !config.has(key) || !values.length || (Array.isArray(record[key]) ? (record[key] as unknown[]).some(v => valid(v) && values.includes(v)) : valid(record[key]) && values.includes(record[key] as Value)));
    return { storageKey, defaults, load, save, update, clearAll, reset, matches };
}
