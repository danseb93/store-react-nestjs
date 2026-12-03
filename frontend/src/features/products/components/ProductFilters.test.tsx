import { fireEvent, render, screen } from '@testing-library/react'
import { jest } from '@jest/globals'
import { ProductFilters } from './ProductFilters'

describe('product price filters', () => {
  it('formats thousands with periods and applies the numeric price', () => {
    const onApply = jest.fn()
    render(
      <ProductFilters onApply={onApply} onClear={jest.fn()} hasFilters={false} />,
    )

    const minimum = screen.getByPlaceholderText('Desde $')
    const maximum = screen.getByPlaceholderText('Hasta $')
    fireEvent.change(minimum, { target: { value: '1234567' } })
    fireEvent.change(maximum, { target: { value: '8900000' } })

    expect(minimum).toHaveValue('1.234.567')
    expect(maximum).toHaveValue('8.900.000')
    fireEvent.submit(minimum.closest('form')!)
    expect(onApply).toHaveBeenCalledWith({
      name: undefined,
      minPrice: 1234567,
      maxPrice: 8900000,
    })
  })
})
