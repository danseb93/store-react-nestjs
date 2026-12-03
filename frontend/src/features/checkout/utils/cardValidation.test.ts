import {
  getCardBrand,
  isValidCardNumber,
  isValidCardHolder,
  isValidExpiry,
} from './cardValidation'

describe('card validation', () => {
  it('recognizes card brands and validates a checksum-valid card number', () => {
    expect(getCardBrand('')).toBeNull()
    expect(getCardBrand('4111 1111 1111 1111')).toBe('visa')
    expect(getCardBrand('5')).toBe('mastercard')
    expect(getCardBrand('56')).toBe('other')
    expect(getCardBrand('5555 5555 5555 4444')).toBe('mastercard')
    expect(getCardBrand('6011 0000 0000 0004')).toBe('other')
    expect(isValidCardNumber('4111 1111 1111 1111')).toBe(true)
    expect(isValidCardNumber('4111 1111 1111 1111 1')).toBe(false)
  })

  it('rejects invalid numbers and expired or malformed expiry dates', () => {
    expect(isValidCardNumber('4111 1111 1111 1112')).toBe(false)
    expect(isValidCardNumber('1234')).toBe(false)
    expect(isValidCardHolder('Pedro Pérez')).toBe(true)
    expect(isValidCardHolder('Pedro 2 Pérez')).toBe(false)
    expect(isValidCardHolder('Pedro Pérez!')).toBe(false)
    expect(isValidCardHolder('  ab  ')).toBe(false)
    expect(isValidCardHolder('     ')).toBe(false)
    expect(isValidExpiry('13', '30')).toBe(false)
    expect(isValidExpiry('01', '20')).toBe(false)
    expect(isValidExpiry('12', '2')).toBe(false)
  })
})
