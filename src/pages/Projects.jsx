import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { projects } from '../data/index.js'

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (delay = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1], delay },
  }),
}

const categories = ['All', 'Systems Programming', 'Distributed Systems', 'Full-Stack Web', 'Machine Learning', 'NLP']

export default function Projects() {
  const [filter, setFilter] = useState('All')

  const filtered = filter === 'All'
    ? projects
    : filter === 'NLP'
      ? projects.filter(p => p.label.includes('NLP') || p.label.includes('Deep Learning'))
      : projects.filter(p => p.label === filter)

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-inner">
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0.1}>
            <div className="page-tag">Projects</div>
          </motion.div>
          <motion.h1 className="page-title" initial="hidden" animate="visible" variants={fadeUp} custom={0.2}>
            Things I've <em className="italic">built.</em>
          </motion.h1>
          <motion.p className="page-desc" initial="hidden" animate="visible" variants={fadeUp} custom={0.3}>
            From systems programming to full-stack apps — each project solves a real problem end to end.
            Built with care, tested under pressure.
          </motion.p>
        </div>
      </div>

      <section className="section">
        <div className="section-inner">

          {/* Filter pills */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '3rem' }}
          >
            {categories.map(cat => (
              <motion.button
                key={cat}
                onClick={() => setFilter(cat)}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                style={{
                  padding: '0.5rem 1.2rem',
                  borderRadius: '100px',
                  border: '1px solid',
                  borderColor: filter === cat ? 'var(--accent)' : 'var(--border)',
                  background: filter === cat ? 'rgba(201,255,87,0.08)' : 'transparent',
                  color: filter === cat ? 'var(--accent)' : 'var(--text-dim)',
                  fontSize: '0.78rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  cursor: 'pointer',
                  fontFamily: 'var(--sans)',
                  transition: 'all 0.25s',
                }}
              >
                {cat}
              </motion.button>
            ))}
          </motion.div>

          {/* Projects grid */}
          <motion.div
            layout
            className="projects-grid"
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((project, i) => (
                <ProjectCard key={project.id} project={project} index={i} />
              ))}
            </AnimatePresence>
          </motion.div>

        </div>
      </section>
    </motion.main>
  )
}

function ProjectCard({ project, index }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="project-card"
    >
      <div className="project-label" style={{ marginBottom: '1rem' }}>{project.label}</div>

      <div className="project-num">{project.num}</div>
      <div className="project-name">{project.name}</div>
      <p className="project-desc">{project.desc}</p>

      <div className="project-stack" style={{ marginTop: '1rem' }}>
        {project.stack.map(s => <span key={s}>{s}</span>)}
      </div>

      <div style={{ marginTop: '1.5rem' }}>
        <Link
          to={`/projects/${project.id}`}
          className="btn-primary"
          style={{ fontSize: '0.78rem', padding: '0.5rem 1.2rem' }}
        >
          Full Details →
        </Link>
      </div>
    </motion.div>
  )
}
