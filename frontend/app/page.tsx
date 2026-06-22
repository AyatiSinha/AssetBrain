import HeroSection from '@/components/hero-section'
import TrustedBySection from '@/components/trusted-by-section'
import ProblemStatement from '@/components/problem-statement'
import AIAgentsSection from '@/components/ai-agents-section'
import DashboardSection from '@/components/dashboard-section'
import ArchitectureSection from '@/components/architecture-section'
import FeaturesComparison from '@/components/features-comparison'
import TestimonialsSection from '@/components/testimonials-section'
import CTAFooter from '@/components/cta-footer'
import UploadModal from '@/components/upload-modal'

export default function Home() {
  return (
    <main className="overflow-hidden">
      <HeroSection />
      <TrustedBySection />
      <ProblemStatement />
      <AIAgentsSection />
      <DashboardSection />
      <ArchitectureSection />
      <FeaturesComparison />
      <TestimonialsSection />
      <CTAFooter />
      <UploadModal />
    </main>
  )
}