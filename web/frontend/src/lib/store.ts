import { writable } from 'svelte/store';

export const userToken = writable<string | null>(null);
export const userProfile = writable<{ id: number; username: string } | null>(null);
