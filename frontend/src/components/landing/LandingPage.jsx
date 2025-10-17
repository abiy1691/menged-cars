import { useEffect } from 'react'
import HeroSection from './HeroSection'
import BrandCarousel from './BrandCarousel'
import FeaturedCars from './FeaturedCars'
import StatisticsCounter from './StatisticsCounter'

const LandingPage = () => {
  useEffect(() => {
    // Initialize AOS with error handling
    const initAOS = async () => {
      try {
        const AOS = await import('aos')
        await import('aos/dist/aos.css')
        AOS.default.init({
          duration: 800,
          easing: 'ease-out-cubic',
          once: true,
          offset: 100
        })
      } catch (error) {
        console.warn('AOS failed to load:', error)
      }
    }
    
    initAOS()
  }, [])

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <HeroSection />
      
      {/* Brand Carousel */}
      <BrandCarousel />
      
      {/* Statistics Counter */}
      <StatisticsCounter />
      
      {/* Featured Cars */}
      <FeaturedCars />
      
      {/* Additional Sections can be added here */}
    </div>
  )
}

export default LandingPage