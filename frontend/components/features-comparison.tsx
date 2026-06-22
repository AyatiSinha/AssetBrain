'use client'

import { motion } from 'framer-motion'
import { Check } from 'lucide-react'

const features = [
  {
    category: 'Document Intelligence',
    items: [
      { name: 'PDF & Document Ingestion' },
      { name: 'OCR Processing' },
      { name: 'Entity Extraction' },
      { name: 'Multi-Document Search' },
    ],
  },
  {
    category: 'Knowledge Intelligence',
    items: [
      { name: 'Knowledge Graph Generation' },
      { name: 'AI Copilot' },
      { name: 'Source Citations' },
      { name: 'Semantic Search' },
    ],
  },
  {
    category: 'Operational Intelligence',
    items: [
      { name: 'Compliance Gap Detection' },
      { name: 'Root Cause Analysis' },
      { name: 'Failure Intelligence' },
      { name: 'Audit Evidence Generation' },
    ],
  },
]

export default function FeaturesComparison() {
  return (
    <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-slate-900/50 to-background pointer-events-none" />

      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 max-w-6xl mx-auto"
      >
        {/* Section Header */}
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-4xl sm:text-5xl font-bold mb-4"
          >
            <span className="gradient-text">What AssetBrain Can Do</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
            className="text-xl text-slate-400 max-w-2xl mx-auto"
          >
            A unified AI-powered platform for industrial knowledge discovery, compliance intelligence and operational decision support
          </motion.p>
        </div>

        {/* Comparison Table */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="space-y-8"
        >
          {features.map((category, catIdx) => (
            <motion.div
              key={catIdx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: catIdx * 0.1 }}
              viewport={{ once: true }}
              className="glass rounded-xl overflow-hidden"
            >
              {/* Category Header */}
              <div className="px-6 py-4 border-b border-white/10 bg-white/3">
                <h3 className="font-bold text-white">{category.category}</h3>
              </div>

              {/* Features List */}
              <div className="divide-y divide-white/5">
                {category.items.map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    transition={{ duration: 0.4, delay: i * 0.05 }}
                    viewport={{ once: true }}
                    className="px-6 py-4 flex items-center justify-between hover:bg-white/3 transition-colors"
                  >
                    <span className="text-slate-300">{item.name}</span>
                    <motion.div
  whileHover={{ scale: 1.2 }}
  className="flex items-center justify-center"
>
  <Check className="w-5 h-5 text-teal-400" />
</motion.div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Legend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          viewport={{ once: true }}
          className="mt-12 flex flex-col sm:flex-row gap-8 justify-center text-sm"
        >
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center">
              <Check className="w-3 h-3 text-slate-950" />
            </div>
            <span className="text-slate-300">
              <span className="font-semibold text-teal-400">AssetBrain</span> Built-in
            </span>
          </div>
        </motion.div>
      </motion.div>
    </section>
  )
}
