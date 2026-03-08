import { motion } from 'framer-motion'
import { skills } from '../data/index.js'

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (delay = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1], delay },
  }),
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
}

const tagVariant = {
  hidden: { opacity: 0, scale: 0.85, y: 10 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
}

const coreAreas = [
  { title: 'Backend Engineering', desc: 'Building scalable APIs, microservices, and data pipelines with Java & Spring Boot. Experienced in high-throughput production systems.' },
  { title: 'Systems Programming', desc: 'Low-level C/C++ development with POSIX threads, IPC mechanisms, and X11 for custom terminal and GUI applications.' },
  { title: 'Database Optimization', desc: 'MySQL query optimization, indexing strategies, and data modeling. Reduced query latency from 60s to 1s in production.' },
  { title: 'Machine Learning', desc: 'End-to-end ML pipelines from scratch — SVMs, data preprocessing, cross-validation, and visualization with Python.' },
  { title: 'Full-Stack Web', desc: 'React frontends, Node.js/Express backends, MongoDB for data storage. Built secure file-sharing and collaboration tools.' },
  { title: 'Concurrent Systems', desc: 'Designed lock-free architectures, CRDT-based synchronization, and multi-threaded systems for real-time applications.' },
]

export default function Skills() {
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
            <div className="page-tag">Skills & Expertise</div>
          </motion.div>
          <motion.h1 className="page-title" initial="hidden" animate="visible" variants={fadeUp} custom={0.2}>
            What I work <em className="italic">with.</em>
          </motion.h1>
          <motion.p className="page-desc" initial="hidden" animate="visible" variants={fadeUp} custom={0.3}>
            A combination of systems-level expertise, full-stack proficiency, and machine learning fundamentals —
            built through production work and academic research.
          </motion.p>
        </div>
      </div>

      {/* Core Areas */}
      <section className="section">
        <div className="section-inner">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={fadeUp}
            style={{ marginBottom: '3rem' }}
          >
            <div className="section-label">Core Areas</div>
            <h2 className="section-title">What I specialize in.</h2>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={stagger}
            className="core-areas-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '1.5rem',
            }}
          >
            {coreAreas.map((area, i) => (
              <motion.div
                key={area.title}
                variants={tagVariant}
                whileHover={{ borderColor: 'var(--accent)', y: -4 }}
                transition={{ duration: 0.25 }}
                style={{
                  padding: '2rem',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: '14px',
                  cursor: 'default',
                }}
              >
                <div style={{
                  width: 36, height: 36, background: 'rgba(201,255,87,0.07)',
                  borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: '1rem', fontSize: '0.75rem', color: 'var(--accent)',
                  fontVariantNumeric: 'tabular-nums', fontWeight: 500,
                }}>
                  {String(i + 1).padStart(2, '0')}
                </div>
                <div style={{ fontSize: '1rem', fontWeight: 500, marginBottom: '0.6rem' }}>{area.title}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-dim)', lineHeight: 1.7 }}>{area.desc}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="section border-top">
        <div className="section-inner">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={fadeUp}
            style={{ marginBottom: '3.5rem' }}
          >
            <div className="section-label">Tech Stack</div>
            <h2 className="section-title">Tools &amp; technologies.</h2>
          </motion.div>

          <div className="skills-grid">
            {Object.entries(skills).map(([group, tags], gi) => (
              <motion.div
                key={group}
                className="skill-group"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-60px' }}
                variants={stagger}
                custom={gi * 0.1}
              >
                <h3>{group}</h3>
                <div className="skill-tags">
                  {tags.map(tag => (
                    <motion.span key={tag} variants={tagVariant} whileHover={{ scale: 1.04 }}>
                      {tag}
                    </motion.span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <style>{`
        @media (max-width: 900px) {
          .core-areas-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 600px) {
          .core-areas-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </motion.main>
  )
}
