export const checkoutConfig = {
  wompiApiUrl: (
    import.meta.env?.VITE_WOMPI_API_URL || 'https://sandbox.wompi.co/v1'
  ).replace(/\/+$/, ''),
  wompiPublicKey: import.meta.env?.VITE_WOMPI_PUBLIC_KEY?.trim(),
}
