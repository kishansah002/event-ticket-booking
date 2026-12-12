/** Same limits the backend enforces; checked here too so mistakes show instantly. */
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export function validateImageFile(file: File): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) return 'Image must be a JPEG, PNG or WebP file'
  if (file.size > MAX_IMAGE_BYTES) return 'Image must be 2 MB or smaller'
  return null
}
