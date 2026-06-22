'use client'

import { motion } from 'framer-motion'

const testimonials = [
  {
    title: 'Knowledge Fragmentation',
    content:
      'Industrial knowledge is scattered across manuals, SOPs, maintenance logs, inspection reports and email archives, making information difficult to find when needed.',
  },
  {
    title: 'Knowledge Loss Risk',
    content:
      'As experienced engineers retire, decades of undocumented operational expertise disappear, creating a growing knowledge gap across organizations.',
  },
  {
    title: 'Slow Decision Making',
    content:
      'Teams spend significant time searching for information instead of solving problems, delaying maintenance, compliance and operational decisions.',
  },
]

export default function TestimonialsSection() {
  return (
    <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-slate-900/30 to-background pointer-events-none" />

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
            Industry <span className="gradient-text">Challenges</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
            className="text-xl text-slate-400 max-w-2xl mx-auto"
          >
            The industrial knowledge problems AssetBrain is designed to solve
          </motion.p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -8 }}
              className="glass rounded-xl p-6 flex flex-col h-full hover:border-teal-500/50 transition-all"
            >
              <h3 className="text-xl font-bold text-white mb-4">
                {testimonial.title}
              </h3>

              <p className="text-slate-300 leading-relaxed flex-grow">
                {testimonial.content}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Trust Metrics */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          viewport={{ once: true }}
          className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-4 p-6 sm:p-8 glass rounded-xl"
        >
          {[
  { label: 'Work Time Spent Searching Information', value: '35%' },
  { label: 'Disconnected Document Systems', value: '7-12' },
  { label: 'Downtime Linked To Missing Knowledge', value: '22%' },
  { label: 'Engineers Retiring This Decade', value: '25%' },
].map((metric, i) => (
            <motion.div
              key={i}
              whileHover={{ scale: 1.05 }}
              className="text-center"
            >
              <div className="text-2xl sm:text-3xl font-bold gradient-text mb-1">
                {metric.value}
              </div>
              <p className="text-xs sm:text-sm text-slate-400">{metric.label}</p>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </section>
  )
}
