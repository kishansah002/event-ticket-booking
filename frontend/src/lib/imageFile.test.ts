import { MAX_IMAGE_BYTES, validateImageFile } from './imageFile'

const file = (type: string, size = 1000) => new File([new Uint8Array(size)], 'poster', { type })

describe('validateImageFile', () => {
  it.each(['image/jpeg', 'image/png', 'image/webp'])('accepts %s', (type) => {
    expect(validateImageFile(file(type))).toBeNull()
  })

  it.each(['image/gif', 'image/svg+xml', 'application/pdf', ''])('rejects %s', (type) => {
    expect(validateImageFile(file(type))).toBe('Image must be a JPEG, PNG or WebP file')
  })

  it('accepts exactly 2 MB but not more', () => {
    expect(validateImageFile(file('image/png', MAX_IMAGE_BYTES))).toBeNull()
    expect(validateImageFile(file('image/png', MAX_IMAGE_BYTES + 1))).toBe('Image must be 2 MB or smaller')
  })
})
