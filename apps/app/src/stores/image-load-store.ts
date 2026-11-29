const MAX_SIZE = 300;

const loadedSources = new Set<string>();

export function hasImageLoaded(src: string): boolean {
  return loadedSources.has(src);
}

export function markImageLoaded(src: string): void {
  loadedSources.add(src);

  const overflow = loadedSources.size - MAX_SIZE;
  if (overflow <= 0) {
    return;
  }

  let removed = 0;
  for (const oldestSource of loadedSources) {
    if (removed >= overflow) {
      return;
    }

    loadedSources.delete(oldestSource);
    removed += 1;
  }
}
