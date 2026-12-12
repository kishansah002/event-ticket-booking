import { datePresetRange } from './datePresets'

// Fixed "now": Wednesday 10 March 2027, local time.
const wed = new Date(2027, 2, 10, 15, 30)

describe('datePresetRange', () => {
  it('today is just the current date', () => {
    expect(datePresetRange('today', wed)).toEqual({ from: '2027-03-10', to: '2027-03-10' })
  })

  it('tomorrow is the next date', () => {
    expect(datePresetRange('tomorrow', wed)).toEqual({ from: '2027-03-11', to: '2027-03-11' })
  })

  it('this weekend is the coming Saturday and Sunday', () => {
    expect(datePresetRange('weekend', wed)).toEqual({ from: '2027-03-13', to: '2027-03-14' })
  })

  it('on a Sunday, this weekend is just today', () => {
    expect(datePresetRange('weekend', new Date(2027, 2, 14, 10))).toEqual({ from: '2027-03-14', to: '2027-03-14' })
  })

  it('handles month ends', () => {
    expect(datePresetRange('tomorrow', new Date(2027, 2, 31, 9))).toEqual({ from: '2027-04-01', to: '2027-04-01' })
  })
})
