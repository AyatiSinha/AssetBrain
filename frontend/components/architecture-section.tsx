'use client'

import { motion } from 'framer-motion'
import { Database, Cloud, Lock, Zap } from 'lucide-react'

const architectureComponents = [
  {
    title: 'Document Intelligence Layer',
    description:
      'OCR, entity extraction and document understanding across PDFs, SOPs, reports and emails.',
    icon: Zap,
    color: 'from-teal-400 to-cyan-400',
  },
  {
    title: 'Knowledge Graph Layer',
    description:
      'Connect equipment, incidents, work orders, personnel and compliance records.',
    icon: Database,
    color: 'from-purple-400 to-pink-400',
  },
  {
    title: 'Retrieval & Search Layer',
    description:
      'Vector search and semantic retrieval across industrial knowledge sources.',
    icon: Cloud,
    color: 'from-blue-400 to-teal-400',
  },
  {
    title: 'AI Copilot Layer',
    description:
      'Context-aware answers, citations, root cause analysis and recommendations.',
    icon: Lock,
    color: 'from-orange-400 to-red-400',
  },
]

export default function ArchitectureSection() {
  return (
    <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900/50 via-background to-slate-900/50 pointer-events-none" />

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
            <span className="gradient-text">Industrial Knowledge Intelligence Architecture</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
            className="text-xl text-slate-400 max-w-2xl mx-auto"
          >
            Transforming fragmented industrial documents into connected, searchable and actionable intelligence.
          </motion.p>
        </div>

        {/* Architecture Grid */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {architectureComponents.map((component, i) => {
            const Icon = component.icon
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.05 }}
                className="glass rounded-xl p-6 hover:border-teal-500/50 transition-all group cursor-pointer"
              >
                {/* Icon */}
                <div className={`w-14 h-14 rounded-lg bg-gradient-to-br ${component.color} p-3 text-white mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon className="w-full h-full" />
                </div>

                {/* Title */}
                <h3 className="text-lg font-bold text-white mb-2">{component.title}</h3>

                {/* Description */}
                <p className="text-slate-400 text-sm">{component.description}</p>

                {/* Connection Lines */}
                <div className="mt-4 flex gap-1">
                  {[...Array(3)].map((_, j) => (
                    <motion.div
                      key={j}
                      className="h-0.5 bg-gradient-to-r from-teal-400 to-transparent flex-1"
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      transition={{ duration: 0.8, delay: j * 0.1 }}
                      style={{ transformOrigin: 'left' }}
                    />
                  ))}
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Tech Stack */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          viewport={{ once: true }}
          className="glass rounded-xl p-6 sm:p-8"
        >
          <h3 className="text-xl font-bold text-white mb-6">Technology Stack</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {['Next.js','FastAPI','Gemini 2.5 Flash','ChromaDB','Neo4j','PyMuPDF','Tesseract OCR','LlamaIndex'].map((tech, i) => (
              <motion.div
                key={i}
                whileHover={{ scale: 1.05 }}
                className="bg-white/5 rounded-lg px-4 py-3 border border-white/10 hover:border-teal-500/50 transition-colors text-center text-sm font-medium text-slate-300"
              >
                {tech}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </section>
  )
}
