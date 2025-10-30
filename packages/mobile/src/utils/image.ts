/**
 * Generate a random image URL from picsum.photos
 * @param width Image width in pixels
 * @param height Image height in pixels
 * @param seed Optional seed for consistent random images
 * @returns Image URL string
 */
export function getPicsumImage(
  width: number = 400,
  height: number = 300,
  seed?: string,
): string {
  if (seed) {
    return `https://picsum.photos/seed/${seed}/${width}/${height}`;
  }
  return `https://picsum.photos/${width}/${height}`;
}

/**
 * Generate a square image URL from picsum.photos
 * @param size Image size in pixels (width and height)
 * @param seed Optional seed for consistent random images
 * @returns Image URL string
 */
export function getPicsumSquare(size: number = 400, seed?: string): string {
  return getPicsumImage(size, size, seed);
}

/**
 * Generate a profile avatar URL from picsum.photos
 * @param seed Optional seed for consistent random images (use user ID for consistent avatars)
 * @returns Image URL string for profile avatar (200x200)
 */
export function getProfileAvatar(seed?: string): string {
  return getPicsumSquare(200, seed);
}

