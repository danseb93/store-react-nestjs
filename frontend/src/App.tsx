import { ProductCatalogScreen } from './features/products/screens/ProductCatalogScreen'
import { SiteFooter } from './shared/components/SiteFooter'
import { SiteHeader } from './shared/components/SiteHeader'

function App() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <SiteHeader />
      <main>
        <ProductCatalogScreen />
      </main>
      <SiteFooter />
    </div>
  )
}

export default App
