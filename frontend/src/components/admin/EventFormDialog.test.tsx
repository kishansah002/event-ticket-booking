import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { makeEvent } from '../../test/fixtures'
import { EventFormDialog } from './EventFormDialog'

// Let the test pick "wrong" files too, as a user could by changing the file dialog filter.
const user = () => userEvent.setup({ applyAccept: false })
const png = () => new File([new Uint8Array(500)], 'poster.png', { type: 'image/png' })
const picker = () => screen.getByLabelText(/poster image/i)

describe('EventFormDialog poster image', () => {
  it('previews the chosen image and passes it along when creating', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<EventFormDialog onSubmit={onSubmit} onClose={vi.fn()} />)
    const image = png()

    await user().upload(picker(), image)

    expect(screen.getByRole('img', { name: 'Poster preview' })).toBeInTheDocument()
    await user().click(screen.getByRole('button', { name: 'Create event' }))
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ name: '' }), image)
  })

  it('creates without an image when none is chosen', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<EventFormDialog onSubmit={onSubmit} onClose={vi.fn()} />)

    await user().click(screen.getByRole('button', { name: 'Create event' }))

    expect(onSubmit).toHaveBeenCalledWith(expect.any(Object), undefined)
  })

  it('refuses files that are not JPEG, PNG or WebP', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<EventFormDialog onSubmit={onSubmit} onClose={vi.fn()} />)

    await user().upload(picker(), new File(['hello'], 'notes.txt', { type: 'text/plain' }))

    expect(screen.getByText('Image must be a JPEG, PNG or WebP file')).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: 'Poster preview' })).not.toBeInTheDocument()
    await user().click(screen.getByRole('button', { name: 'Create event' }))
    expect(onSubmit).toHaveBeenCalledWith(expect.any(Object), undefined)
  })

  it('refuses images over 2 MB', async () => {
    render(<EventFormDialog onSubmit={vi.fn()} onClose={vi.fn()} />)

    await user().upload(picker(), new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'big.png', { type: 'image/png' }))

    expect(screen.getByText('Image must be 2 MB or smaller')).toBeInTheDocument()
  })

  it('shows the current image when editing and can remove it', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    const event = makeEvent({ imageUrl: '/api/events/evt-1/image?v=1' })
    render(<EventFormDialog event={event} onSubmit={onSubmit} onClose={vi.fn()} />)

    expect(screen.getByRole('img', { name: 'Poster preview' })).toHaveAttribute('src', '/api/events/evt-1/image?v=1')
    await user().click(screen.getByRole('button', { name: 'Remove image' }))
    expect(screen.queryByRole('img', { name: 'Poster preview' })).not.toBeInTheDocument()
    await user().click(screen.getByRole('button', { name: 'Save changes' }))

    // Nothing else changed, but removing the image still counts as a change.
    expect(onSubmit).toHaveBeenCalledWith({}, null)
  })

  it('can replace the image when editing', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<EventFormDialog event={makeEvent()} onSubmit={onSubmit} onClose={vi.fn()} />)
    const image = png()

    await user().upload(picker(), image)
    await user().click(screen.getByRole('button', { name: 'Save changes' }))

    expect(onSubmit).toHaveBeenCalledWith({}, image)
  })

  it('just closes when editing with no changes at all', async () => {
    const onSubmit = vi.fn()
    const onClose = vi.fn()
    render(<EventFormDialog event={makeEvent()} onSubmit={onSubmit} onClose={onClose} />)

    await user().click(screen.getByRole('button', { name: 'Save changes' }))

    expect(onSubmit).not.toHaveBeenCalled()
    expect(onClose).toHaveBeenCalled()
  })
})
