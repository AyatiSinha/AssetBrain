'use client'

import { motion } from 'framer-motion'
import { ArrowRight, Mail, Send, Share2 } from 'lucide-react'
import { useStore } from '@/lib/store'

export default function CTAFooter() {
  const { setUploadModalOpen } = useStore()
  return (
    <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 relative overflow-hidden border-t border-white/10">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-slate-900/20 to-slate-950 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 max-w-4xl mx-auto"
      >
        {/* Main CTA */}
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-4 leading-tight"
          >
            Transform Documents Into
<span className="block gradient-text mt-2">
Actionable Intelligence
</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
            className="text-xl text-slate-400 mb-8 max-w-2xl mx-auto"
          >
            Upload industrial documents, connect fragmented knowledge and get AI-powered answers with source citations
          </motion.p>
          <div className="flex flex-wrap justify-center gap-3 mb-8 text-sm text-slate-300">
  <span>PDFs</span>
  <span>•</span>
  <span>SOPs</span>
  <span>•</span>
  <span>Inspection Reports</span>
  <span>•</span>
  <span>Work Orders</span>
  <span>•</span>
  <span>Email Archives</span>
</div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            viewport={{ once: true }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <button
              onClick={() => setUploadModalOpen(true)}
              className="group relative px-8 py-4 bg-gradient-to-r from-teal-500 to-cyan-500 rounded-lg font-semibold text-slate-950 hover:shadow-lg hover:shadow-teal-500/50 transition-all duration-300 flex items-center gap-2 justify-center"
            >
              Upload Documents
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => setUploadModalOpen(true)}
              className="px-8 py-4 glass font-semibold text-slate-200 hover:bg-white/10 transition-all duration-300 rounded-lg"
            >
              Explore Platform
            </button>
          </motion.div>
        </div>

        {/* Trust Badges */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          viewport={{ once: true }}
          className="py-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-8"
        >
          {[
 'OCR & Document Intelligence',
 'Knowledge Graph Generation',
 'Semantic Search',
 'Answers With Citations'
].map((badge, i) => (
            <div key={i} className="flex items-center gap-2 text-sm text-slate-400">
              <div className="w-2 h-2 rounded-full bg-teal-400" />
              {badge}
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.5 }}
        viewport={{ once: true }}
        className="relative z-10 max-w-6xl mx-auto mt-16 pt-12 border-t border-white/10"
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          {[
  {
    title: 'Platform',
    links: [
      'AI Copilot',
      'Knowledge Graph',
      'Compliance Intelligence',
      'Failure Intelligence',
    ],
  },
  {
    title: 'Capabilities',
    links: [
      'Document Processing',
      'OCR',
      'Entity Extraction',
      'Semantic Search',
    ],
  },
  {
    title: 'Technology',
    links: [
      'Next.js',
      'FastAPI',
      'Gemini API',
      'ChromaDB',
    ],
  },
  {
    title: 'Architecture',
    links: [
      'Document Layer',
      'Knowledge Graph',
      'Vector Search',
      'AI Copilot',
    ],
  },
].map((section, i) => (
            <div key={i}>
              <p className="font-semibold text-white mb-4">{section.title}</p>
              <ul className="space-y-2">
                {section.links.map((link, j) => (
                  <li key={j}>
                    <a
                      href="#"
                      className="text-slate-400 hover:text-teal-400 transition-colors text-sm"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Footer Bottom */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-white/10">
          <div className="text-sm text-slate-500">
            AssetBrain • Industrial Knowledge Intelligence Platform
          </div>
        </div>
      </motion.div>
    </section>
  )
}