'use client'

import { motion } from 'framer-motion'
import { BarChart3, Activity, AlertTriangle, TrendingUp } from 'lucide-react'

export default function DashboardSection() {
  const metrics = [
    { label: 'Documents Indexed', value: '2,847', icon: Activity, color: 'text-teal-400' },
    { label: 'Knowledge Graph Nodes', value: '8,432', icon: AlertTriangle, color: 'text-orange-400' },
    { label: 'Compliance Findings', value: '14', icon: TrendingUp, color: 'text-green-400' },
    { label: 'AI Queries Processed', value: '1,297', icon: BarChart3, color: 'text-blue-400' },
  ]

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
        <div className="mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-4xl sm:text-5xl font-bold mb-4"
          >
            <span className="gradient-text">Industrial Knowledge Intelligence Platform</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
            className="text-xl text-slate-400 max-w-2xl"
          >
            Unified visibility across documents, incidents, work orders, compliance records and operational knowledge.
          </motion.p>
        </div>

        {/* Main Dashboard Preview */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="glass rounded-2xl p-6 sm:p-8 mb-8 border-teal-500/30 shadow-2xl"
        >
          {/* Dashboard Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 pb-6 border-b border-white/10">
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">Knowledge Intelligence Dashboard</h3>
              <p className="text-sm text-slate-400">Real-time industrial knowledge and document intelligence overview</p>
            </div>
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="mt-4 sm:mt-0 w-3 h-3 rounded-full bg-green-400 shadow-lg shadow-green-400/50"
            />
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {metrics.map((metric, i) => {
              const Icon = metric.icon
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: i * 0.1 }}
                  viewport={{ once: true }}
                  className="bg-white/5 rounded-lg p-4 border border-white/10 hover:border-teal-500/30 transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-slate-400">{metric.label}</span>
                    <Icon className={`w-4 h-4 ${metric.color}`} />
                  </div>
                  <div className="text-2xl font-bold text-white">{metric.value}</div>
                </motion.div>
              )
            })}
          </div>

          {/* Chart Placeholder */}
          <div className="mt-8 pt-8 border-t border-white/10">
            <div className="h-64 bg-gradient-to-br from-teal-500/10 via-purple-500/10 to-cyan-500/10 rounded-lg border border-white/5 flex items-center justify-center">
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-center"
              >
                <BarChart3 className="w-12 h-12 text-slate-500 mx-auto mb-2" />
                <p className="text-slate-500">Knowledge Graph & Document Intelligence Analytics</p>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Two Column Dashboard Showcase */}
        <div className="grid md:grid-cols-2 gap-6">
          {[
            {
              title: 'Root Cause Analysis Dashboard',
              desc: 'AI-powered analysis of incidents, failures and maintenance history',
              features: [
                'Related Incidents',
                'Failure Patterns',
                'Recommended Actions'
              ],
            },
            {
              title: 'Compliance Intelligence Dashboard',
              desc: 'Continuous monitoring of regulations, procedures and audit readiness',
              features: [
                'Compliance Gaps',
                'Audit Evidence',
                'Regulatory References'
              ],
            },
          ].map((dashboard, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: i === 0 ? -20 : 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              viewport={{ once: true }}
              className="glass rounded-xl p-6 hover:border-teal-500/50 transition-colors"
            >
              <h3 className="text-lg font-bold text-white mb-2">{dashboard.title}</h3>
              <p className="text-sm text-slate-400 mb-4">{dashboard.desc}</p>
              <div className="space-y-2">
                {dashboard.features.map((feature, j) => (
                  <div key={j} className="flex items-center gap-2 text-sm text-slate-300">
                    <div className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                    {feature}
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  )
}
