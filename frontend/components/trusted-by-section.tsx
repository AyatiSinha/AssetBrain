'use client'

import { motion } from 'framer-motion'

const sources = [
  'PDF Documents',
  'SOPs',
  'Inspection Reports',
  'Maintenance Logs',
  'Work Orders',
  'Engineering Drawings',
  'Email Archives',
  'Safety Procedures',
]

export default function TrustedBySection() {
  return (
    <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 border-y border-white/10 bg-gradient-to-b from-background via-slate-900/50 to-background">
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="max-w-6xl mx-auto text-center"
      >
        <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-8">
          Supported Knowledge Sources
        </p>

        <motion.div
          className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-8"
          variants={{
            visible: {
              transition: {
                staggerChildren: 0.1,
              },
            },
          }}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {sources.map((source, i) => (
            <motion.div
              key={i}
              variants={{
                hidden: { opacity: 0, y: 10 },
                visible: { opacity: 1, y: 0 },
              }}
              whileHover={{ scale: 1.05 }}
              className="glass p-4 rounded-lg flex items-center justify-center h-16 hover:border-teal-500/50 transition-colors"
            >
              <span className="font-semibold text-slate-300">{source}</span>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </section>
  )
}
