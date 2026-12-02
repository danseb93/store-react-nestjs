import { useEffect, useState } from 'react'

export function useProductDetails(imageCount: number) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [isImageExpanded, setIsImageExpanded] = useState(false)

  useEffect(() => {
    if (imageCount < 2 || isImageExpanded) return
    const intervalId = window.setInterval(() => {
      setCurrentImageIndex((current) => (current + 1) % imageCount)
    }, 3500)
    return () => window.clearInterval(intervalId)
  }, [imageCount, isImageExpanded])

  useEffect(() => {
    if (!isImageExpanded) return
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.stopPropagation()
        setIsImageExpanded(false)
      }
    }
    document.addEventListener('keydown', handleKeyDown, true)
    return () => document.removeEventListener('keydown', handleKeyDown, true)
  }, [isImageExpanded])

  function previousImage() {
    setCurrentImageIndex((current) => (current - 1 + imageCount) % imageCount)
  }

  function nextImage() {
    setCurrentImageIndex((current) => (current + 1) % imageCount)
  }

  return {
    currentImageIndex,
    setCurrentImageIndex,
    isImageExpanded,
    setIsImageExpanded,
    previousImage,
    nextImage,
  }
}
