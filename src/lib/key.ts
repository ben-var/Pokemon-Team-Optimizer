// The user's Anthropic API key, kept only in this browser's localStorage.
const KEY_STORAGE = "pto.anthropicKey";
export const getKey = () => localStorage.getItem(KEY_STORAGE) ?? "";
export const setKey = (k: string) => (k ? localStorage.setItem(KEY_STORAGE, k.trim()) : localStorage.removeItem(KEY_STORAGE));
