import { useEffect, useState } from 'react'

export function useProductCard(imageCount: number) {
  const [isHovered, setIsHovered] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  useEffect(() => {
    if (!isHovered || imageCount < 2) return

    const intervalId = window.setInterval(() => {
      setCurrentImageIndex((current) => (current + 1) % imageCount)
    }, 3000)

    return () => window.clearInterval(intervalId)
  }, [imageCount, isHovered])

  function handleMouseLeave() {
    setIsHovered(false)
    setCurrentImageIndex(0)
  }

  return {
    isHovered,
    currentImageIndex,
    setIsHovered,
    handleMouseLeave,
  }
}
