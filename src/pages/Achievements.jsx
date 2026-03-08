import { motion } from 'framer-motion'
import { achievements } from '../data/index.js'

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (delay = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1], delay },
  }),
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
}

const cardVariant = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
}

const extraAchievements = [
  {
    icon: '⬡',
    title: 'DSA Instructor',
    desc: 'Taught Data Structures and Algorithms as an instructor at the CodeChef HITK Chapter, mentoring junior developers.',
  },
  {
    icon: '◉',
    title: 'Production Impact',
    desc: 'Systems built at RMGX serve 5,000+ users with 60x query latency improvement and 5,000+ automated monthly documents.',
  },
]

export default function Achievements() {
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
            <div className="page-tag">Achievements</div>
          </motion.div>
          <motion.h1 className="page-title" initial="hidden" animate="visible" variants={fadeUp} custom={0.2}>
            Key <em className="italic">milestones.</em>
          </motion.h1>
          <motion.p className="page-desc" initial="hidden" animate="visible" variants={fadeUp} custom={0.3}>
            Recognition, rankings, and real-world impact — highlights from my professional and
            academic journey.
          </motion.p>
        </div>
      </div>

      {/* Main Achievements */}
      <section className="section">
        <div className="section-inner">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={fadeUp}
            style={{ marginBottom: '3rem' }}
          >
            <div className="section-label">Highlights</div>
            <h2 className="section-title">Standout moments.</h2>
          </motion.div>

          <motion.div
            className="ach-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={stagger}
          >
            {achievements.map(a => (
              <motion.div
                key={a.id}
                className="ach-card"
                variants={cardVariant}
                whileHover={{ borderColor: 'var(--accent)', y: -6, scale: 1.01 }}
                transition={{ duration: 0.25 }}
              >
                <span className="ach-icon">{a.icon}</span>
                <div className="ach-title">{a.title}</div>
                <div className="ach-desc">{a.desc}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* GATE Spotlight */}
      <section className="section border-top">
        <div className="section-inner">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={fadeUp}
            style={{ marginBottom: '3rem' }}
          >
            <div className="section-label">Spotlight</div>
            <h2 className="section-title">GATE CSE 2025.</h2>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={fadeUp}
            custom={0.1}
            className="gate-stats-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: '1.5rem',
              marginBottom: '3rem',
            }}
          >
            {[
              { value: '268', label: 'All India Rank' },
              { value: '99.84', label: 'Percentile' },
              { value: '170K+', label: 'Candidates' },
              { value: 'Top 0.16%', label: 'Nationwide' },
            ].map(s => (
              <motion.div
                key={s.label}
                whileHover={{ borderColor: 'var(--accent)', y: -4 }}
                transition={{ duration: 0.25 }}
                style={{
                  padding: '2rem',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: '14px',
                  textAlign: 'center',
                  cursor: 'default',
                }}
              >
                <div style={{ fontFamily: 'var(--serif)', fontSize: '2.5rem', color: 'var(--accent)', lineHeight: 1, marginBottom: '0.5rem' }}>
                  {s.value}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  {s.label}
                </div>
              </motion.div>
            ))}
          </motion.div>

          <motion.p
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            custom={0.2}
            style={{ fontSize: '1rem', color: 'var(--text-mid)', lineHeight: 1.75, maxWidth: '600px' }}
          >
            Cracked GATE CSE while working full-time as a Software Engineer II at RMGX Technologies.
            This milestone enabled admission to the <strong style={{ color: 'var(--text)' }}>M.Tech program at IIT Kharagpur</strong>,
            where I'm now maintaining a 9.48 CGPA.
          </motion.p>
        </div>
      </section>

      {/* More Achievements */}
      <section className="section border-top">
        <div className="section-inner">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={fadeUp}
            style={{ marginBottom: '3rem' }}
          >
            <div className="section-label">More</div>
            <h2 className="section-title">Other highlights.</h2>
          </motion.div>

          <motion.div
            className="ach-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={stagger}
          >
            {extraAchievements.map((a, i) => (
              <motion.div
                key={i}
                className="ach-card"
                variants={cardVariant}
                whileHover={{ borderColor: 'var(--accent)', y: -5 }}
                transition={{ duration: 0.25 }}
              >
                <span className="ach-icon">{a.icon}</span>
                <div className="ach-title">{a.title}</div>
                <div className="ach-desc">{a.desc}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <style>{`
        @media (max-width: 900px) {
          .gate-stats-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 480px) {
          .gate-stats-grid { grid-template-columns: 1fr 1fr !important; }
        }
      `}</style>
    </motion.main>
  )
}
