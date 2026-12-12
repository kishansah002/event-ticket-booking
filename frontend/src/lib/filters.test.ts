import { toApiFilters } from './filters'

describe('toApiFilters', () => {
  it('turns dates into an inclusive start-of-day to end-of-day range', () => {
    const result = toApiFilters({ from: '2027-05-01', to: '2027-05-03' })
    expect(new Date(result.from!).getHours()).toBe(0)
    expect(new Date(result.to!).getHours()).toBe(23)
    expect(new Date(result.to!).getMinutes()).toBe(59)
  })

  it('trims text and leaves missing dates empty', () => {
    expect(toApiFilters({ name: '  rock ', venue: '' })).toEqual({ name: 'rock', venue: '', from: '', to: '' })
  })
})
