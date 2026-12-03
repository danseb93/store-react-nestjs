export type CardBrand = 'visa' | 'mastercard' | 'other' | null

export function getCardBrand(cardNumber: string): CardBrand {
  const digits = cardNumber.replace(/\D/g, '')
  if (!digits) return null
  if (digits.startsWith('4')) return 'visa'
  if (digits === '5') return 'mastercard'

  const prefixTwo = Number(digits.slice(0, 2))
  const prefixFour = Number(digits.slice(0, 4))
  if (
    (prefixTwo >= 51 && prefixTwo <= 55) ||
    (prefixFour >= 2221 && prefixFour <= 2720)
  ) {
    return 'mastercard'
  }

  return 'other'
}

export function isValidCardNumber(cardNumber: string): boolean {
  const digits = cardNumber.replace(/\D/g, '')
  if (digits.length < 13 || digits.length > 16) return false

  let sum = 0
  let shouldDouble = false
  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index])
    if (shouldDouble) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
    shouldDouble = !shouldDouble
  }

  return sum % 10 === 0
}

export function isValidCardHolder(cardHolder: string): boolean {
  return cardHolder.trim().length >= 5 && /^[\p{L} ]+$/u.test(cardHolder.trim())
}

export function isValidExpiry(monthValue: string, yearValue: string): boolean {
  const month = Number(monthValue)
  const shortYear = Number(yearValue)
  if (month < 1 || month > 12 || yearValue.length !== 2) return false

  const now = new Date()
  const currentYear = now.getFullYear() % 100
  const currentMonth = now.getMonth() + 1
  return (
    shortYear >= currentYear &&
    shortYear <= currentYear + 20 &&
    (shortYear > currentYear || month >= currentMonth)
  )
}
