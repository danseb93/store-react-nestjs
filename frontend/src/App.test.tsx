import { render, screen } from '@testing-library/react'
import { jest } from '@jest/globals'

await jest.unstable_mockModule('./features/products/screens/ProductCatalogScreen', () => ({
  ProductCatalogScreen: () => <div>Catalog content</div>,
}))
const { default: App } = await import('./App')

describe('application shell', () => {
  it('renders the site navigation, catalog, and footer', () => {
    render(<App />)
    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Nube Market, inicio' })).toBeInTheDocument()
    expect(screen.getByText('Catalog content')).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toHaveTextContent(
      'Encuentra algo que te encante.',
    )
  })
})
