'use client'

import { motion } from 'framer-motion'
import {Brain,FileSearch,Network,Shield,AlertTriangle,} from 'lucide-react'
const agents = [
{
    title: 'Industrial Knowledge Copilot',
    description:
      'Ask questions across manuals, SOPs, maintenance logs, inspection reports, incident records, and engineering documents with source-backed answers.',
    icon: Brain,
    gradient: 'from-teal-400 to-cyan-400',
    delay: 0,
  },
  {
    title: 'Document Intelligence Engine',
    description:
      'Process PDFs, scanned reports, spreadsheets, emails, and technical documents using OCR, entity extraction, and AI-powered understanding.',
    icon: FileSearch,
    gradient: 'from-blue-400 to-cyan-400',
    delay: 0.1,
  },
  {
    title: 'Knowledge Graph Agent',
    description:
      'Connect equipment, incidents, work orders, personnel, risks, and documents into a unified industrial knowledge graph.',
    icon: Network,
    gradient: 'from-purple-400 to-pink-400',
    delay: 0.2,
  },
  {
    title: 'Compliance Intelligence Agent',
    description:
      'Map regulations and operating procedures, detect compliance gaps, and generate audit-ready evidence packages.',
    icon: Shield,
    gradient: 'from-orange-400 to-red-400',
    delay: 0.3,
  },
  {
    title: 'Failure Intelligence Engine',
    description:
      'Analyze historical failures, near misses, inspection findings, and maintenance records to identify recurring patterns and risks.',
    icon: AlertTriangle,
    gradient: 'from-cyan-400 to-blue-400',
    delay: 0.4,
  },
]

export default function AIAgentsSection() {
  return (
    <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Gradient */}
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
            className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-4"
          >
            <span className="block mb-2">Five AI Agents</span>
            <span className="gradient-text">Power Your Industrial Knowledge</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
            className="text-xl text-slate-400 max-w-2xl mx-auto"
          >
          Specialized AI agents ingest documents, build knowledge graphs, answer operational questions, detect compliance gaps and uncover hidden industrial insights.          
          </motion.p>
        </div>

        {/* Agents Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {agents.map((agent, i) => {
            const Icon = agent.icon
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: agent.delay }}
                viewport={{ once: true, margin: '-100px' }}
                whileHover={{ y: -8, scale: 1.02 }}
                className="group glass p-6 rounded-xl hover:border-teal-500/50 transition-all duration-300 cursor-pointer h-full flex flex-col"
              >
                {/* Icon */}
                <div className="mb-4">
                  <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${agent.gradient} p-2.5 text-white group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="w-full h-full" />
                  </div>
                </div>

                {/* Title */}
                <h3 className="text-xl font-bold text-white mb-3">{agent.title}</h3>

                {/* Description */}
                <p className="text-base text-slate-300 group-hover:text-slate-300 transition-colors flex-grow">
                  {agent.description}
                </p>

                {/* Border Accent */}
                <div className="mt-4 pt-4 border-t border-white/5 group-hover:border-teal-500/30 transition-colors">
                  <p className="text-xs font-semibold text-teal-400">Explore Agent →</p>
                </div>
              </motion.div>
            )
          })}
        </div>
      </motion.div>
    </section>
  )
}
