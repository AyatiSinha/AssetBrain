'use client'

import { motion, Variants } from 'framer-motion'
import { ArrowRight, Sparkles } from 'lucide-react'
import { useStore } from '@/lib/store'

export default function HeroSection() {
  const { setUploadModalOpen } = useStore()
  const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.1,
    },
  },
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: 'easeOut',
    },
  },
}

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden px-4 sm:px-6 lg:px-8">
      {/* Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-800 via-background to-background pointer-events-none" />
      
      {/* Animated Gradient Orbs */}
      <motion.div
        className="absolute top-20 -right-40 w-96 h-96 bg-gradient-to-br from-teal-500/20 to-cyan-500/20 rounded-full blur-3xl"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{ duration: 8, repeat: Infinity }}
      />
      <motion.div
        className="absolute -bottom-32 -left-32 w-80 h-80 bg-gradient-to-tr from-purple-500/20 to-pink-500/20 rounded-full blur-3xl"
        animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{ duration: 8, repeat: Infinity, delay: 2 }}
      />

      <motion.div
        className="relative z-10 max-w-4xl text-center"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Badge */}
        <motion.div variants={itemVariants} className="flex justify-center mb-6">
          <div className="glass px-4 py-2 rounded-full flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-teal-400" />
            <span className="text-sm text-slate-300">AI-Powered Industrial Knowledge Intelligence</span>
          </div>
        </motion.div>

        {/* Main Headline */}
        <motion.h1
          variants={itemVariants}
          className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 leading-tight"
        >
          <span className="block mb-2">One Brain for Every</span>
          <span className="gradient-text">Asset, Document</span>
          <span className="block text-slate-300 mt-2">& Decision</span>
        </motion.h1>

        {/* Subheading */}
        <motion.p
          variants={itemVariants}
          className="text-lg sm:text-xl text-slate-400 mb-8 max-w-2xl mx-auto"
        >
          AssetBrain transforms manuals, SOPs, inspection reports,
          maintenance logs and engineering drawings into a unified
          AI-powered knowledge system that delivers instant answers,
          root-cause insights and compliance intelligence.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          variants={itemVariants}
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
            View Live Demo
          </button>
        </motion.div>
        <motion.div
          variants={itemVariants}
          className="mt-6 flex flex-wrap justify-center gap-3 text-sm text-slate-400">
          <span className="glass px-3 py-1 rounded-full">PDFs</span>
          <span className="glass px-3 py-1 rounded-full">SOPs</span>
          <span className="glass px-3 py-1 rounded-full">Inspection Reports</span>
          <span className="glass px-3 py-1 rounded-full">Work Orders</span>
          <span className="glass px-3 py-1 rounded-full">Emails</span>
          <span className="glass px-3 py-1 rounded-full">P&amp;ID Drawings</span>
        </motion.div>

        {/* Stats */}
        <motion.div
          variants={itemVariants}
          className="grid grid-cols-3 gap-4 mt-16 pt-12 border-t border-white/10"
        >
          {[
            { number: '2,847', label: 'Documents Indexed' },
            { number: '8,432', label: 'Knowledge Graph Nodes' },
            { number: '1,297', label: 'AI Queries Processed' },
          ].map((stat, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -5 }}
              className="space-y-2"
            >
              <div className="text-2xl sm:text-3xl font-bold gradient-text">{stat.number}</div>
              <div className="text-sm text-slate-400">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </section>
  )
}