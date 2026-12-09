export type Finisher = { name: string; link?: string; date?: string };

/** Add finishers here by hand; the hub and robots.txt both read this list. Then run npm run check:robots. */
export const scoreboard: Finisher[] = [];
