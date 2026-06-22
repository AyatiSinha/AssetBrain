'use client'

import { motion } from 'framer-motion'
import { AlertCircle, TrendingDown, Lock, Zap } from 'lucide-react'

const challenges = [
  {
    title: 'Knowledge Fragmentation',
    description:
      'Critical operational information is scattered across manuals, reports, spreadsheets, emails and disconnected systems.',
    icon: AlertCircle,
    color: 'text-red-400',
  },
  {
    title: 'Engineering Knowledge Loss',
    description:
      'Decades of expertise disappear when experienced engineers retire, leaving undocumented knowledge behind.',
    icon: Lock,
    color: 'text-orange-400',
  },
  {
    title: 'Disconnected Documents',
    description:
      'Maintenance logs, SOPs, inspection reports and engineering drawings remain isolated across different repositories.',
    icon: TrendingDown,
    color: 'text-amber-400',
  },
  {
    title: 'Slow Root Cause Analysis',
    description:
      'Teams spend hours searching historical records before identifying failure causes and corrective actions.',
    icon: Zap,
    color: 'text-yellow-400',
  },
]

export default function ProblemStatement() {
  return (
    <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900/30 via-background to-slate-900/30 pointer-events-none" />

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
            <span className="block mb-2">Industrial Knowledge Faces</span>
            <span className="gradient-text">Mounting Challenges</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
            className="text-xl text-slate-400 max-w-2xl mx-auto"
          >
            Critical knowledge is fragmented across manuals, SOPs, inspection reports, maintenance records and disconnected systems, slowing decisions and increasing operational risk.
          </motion.p>
        </div>

        {/* Challenges Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {challenges.map((challenge, i) => {
            const Icon = challenge.icon
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.02 }}
                className="glass rounded-xl p-6 border-red-500/20 hover:border-teal-500/50 transition-all group"
              >
                {/* Icon */}
                <div className={`w-12 h-12 rounded-lg bg-white/5 p-2.5 mb-4 group-hover:bg-white/10 transition-all`}>
                  <Icon className={`w-full h-full ${challenge.color}`} />
                </div>

                {/* Title */}
                <h3 className="text-lg font-bold text-white mb-2">{challenge.title}</h3>

                {/* Description */}
                <p className="text-slate-400 text-sm leading-relaxed">
                  {challenge.description}
                </p>

                {/* Arrow */}
                <div className="mt-4 flex items-center gap-2 text-teal-400 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>Learn More</span>
                  <span>→</span>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Impact Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          viewport={{ once: true }}
          className="mt-16 glass rounded-xl p-8 sm:p-12"
        >
          <p className="text-slate-400 mb-6 text-center">The Cost of Inefficiency</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 sm:gap-8">
            {[
              {
                label: 'Time Spent Searching Information',
                value: '35%',
                period: 'of working hours',
              },
              {
                label: 'Disconnected Document Systems',
                value: '7-12',
                period: 'per large industrial plant',
              },
              {
                label: 'Downtime Linked To Missing Knowledge',
                value: '22%',
                period: 'of unplanned downtime events',
              },
            ].map((stat, i) => (
              <motion.div
                key={i}
                whileHover={{ scale: 1.05 }}
                className="text-center"
              >
                <div className="text-2xl sm:text-3xl font-bold gradient-text mb-1">
                  {stat.value}
                </div>
                <p className="text-xs sm:text-sm text-slate-400 font-medium">{stat.label}</p>
                <p className="text-xs text-slate-500">{stat.period}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </section>
  )
}
