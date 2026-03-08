import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'

const DATE_COL = 160

const education = [
  {
    id: 1,
    period: '2025 — Present',
    degree: 'M.Tech — Computer Science & Engineering',
    school: 'IIT Kharagpur',
    type: 'Postgraduate',
    detail: 'CGPA: 9.48 / 10',
    highlights: [
      'Specializing in concurrent systems, distributed computing, and machine learning',
      'Research focus on security vulnerabilities and threat modeling in AI agent systems',
    ],
    courses: ['Algorithm Design & Analysis', 'Information & System Security', 
      'Machine Learning', 'Natural Language Processing', 'Distributed Systems', 
      'High Performance Computer Architecture', 'Data Analytics'
    ],
  },
  {
    id: 2,
    period: '2019 — 2023',
    degree: 'B.Tech — Computer Science & Engineering',
    school: 'Heritage Institute of Technology, Kolkata',
    type: 'Undergraduate',
    detail: 'CGPA: 9.13 / 10',
    highlights: [
      'DSA Instructor at CodeChef HITK Chapter, mentoring 100+ students',
      'Strong foundation in data structures, algorithms, OS, DBMS, and networks',
    ],
    courses: ['Data Structures & Algorithms', 'Operating Systems', 'DBMS', 'Computer Networks', 
      'Object Oriented Programming', 'Computational Mathematics', 'Linear Algebra', 'Probability & Statistics'
    ],
  },
  {
    id: 3,
    period: '2017 — 2019',
    degree: 'Intermediate — Computer Science',
    school: 'Kendriya Vidyalaya Cossipore',
    type: 'Class XII',
    detail: 'Grade: 90.4%',
    highlights: [
      'Studied Computer Science with a focus on programming fundamentals and problem solving',
    ],
    courses: ['Computer Science', 'Physics', 'Chemistry', 'Mathematics'],
  },
  {
    id: 4,
    period: '2007 — 2017',
    degree: 'Matriculation',
    school: 'Kendriya Vidyalaya Cossipore',
    type: 'Class X',
    detail: 'Grade: 10 CGPA',
    highlights: [
      'Completed secondary education with a perfect CGPA, building the academic foundation for further studies',
    ],
    courses: ['Mathematics', 'Science', 'Social Studies', 'English', 'Computer Applications'],
  },
]

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (delay = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1], delay },
  }),
}

function EduEntry({ item, index, isLast }) {
  return (
    <motion.div
      className="tl-row"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-70px' }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: index * 0.1 }}
      style={{ paddingBottom: isLast ? 0 : '3.5rem' }}
    >
      {/* ── Left: date / meta ── */}
      <div className="tl-date">
        <div style={{
          fontSize: '0.82rem',
          color: 'var(--text-dim)',
          fontVariantNumeric: 'tabular-nums',
          lineHeight: 1.6,
          marginBottom: '0.6rem',
        }}>
          {item.period}
        </div>
        <span style={{
          display: 'inline-block',
          fontSize: '0.62rem',
          padding: '0.18rem 0.6rem',
          border: '1px solid var(--border)',
          borderRadius: '100px',
          color: 'var(--text-dim)',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
        }}>
          {item.type}
        </span>
        {item.detail && (
          <div style={{ fontSize: '0.75rem', color: 'var(--accent)', marginTop: '0.5rem', fontWeight: 500 }}>
            {item.detail}
          </div>
        )}
      </div>

      {/* ── Center: dot ── */}
      <div className="tl-dot-col">
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: index * 0.1 + 0.2, duration: 0.4, type: 'spring', stiffness: 200, damping: 14 }}
          style={{
            width: 13,
            height: 13,
            borderRadius: '50%',
            background: 'var(--bg)',
            border: '2px solid var(--accent)',
            boxShadow: '0 0 12px rgba(201,255,87,0.4)',
            flexShrink: 0,
            marginTop: '0.35rem',
            zIndex: 2,
            position: 'relative',
          }}
        />
      </div>

      {/* ── Right: content card ── */}
      <motion.div
        whileHover={{ x: 5 }}
        transition={{ duration: 0.25 }}
        style={{ paddingLeft: '1.5rem' }}
      >
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: '14px',
          padding: '2rem 2.2rem',
          position: 'relative',
          overflow: 'hidden',
        }}>
          {/* Accent top line */}
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1 + 0.3, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'absolute',
              top: 0, left: 0, right: 0,
              height: '2px',
              background: 'linear-gradient(90deg, var(--accent), var(--accent-dim))',
              transformOrigin: 'left',
            }}
          />

          <div style={{ fontSize: '1.25rem', fontWeight: 500, letterSpacing: '-0.01em', marginBottom: '0.25rem' }}>
            {item.degree}
          </div>
          <div style={{ color: 'var(--accent)', fontSize: '0.9rem', marginBottom: '1.4rem' }}>
            {item.school}
          </div>

          <ul className="exp-details" style={{ marginBottom: item.courses ? '1.4rem' : 0 }}>
            {item.highlights.map((h, hi) => (
              <motion.li
                key={hi}
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 + hi * 0.07 + 0.3, duration: 0.45 }}
              >
                {h}
              </motion.li>
            ))}
          </ul>

          {item.courses && item.courses.length > 0 && (
            <>
              <div style={{
                fontSize: '0.65rem',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                color: 'var(--text-dim)',
                marginBottom: '0.7rem',
              }}>
                Key Courses
              </div>
              <div className="exp-tech">
                {item.courses.map((c, ci) => (
                  <motion.span
                    key={c}
                    initial={{ opacity: 0, scale: 0.85 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 + ci * 0.05 + 0.4, duration: 0.3 }}
                    whileHover={{ borderColor: 'var(--accent)', color: 'var(--text)' }}
                  >
                    {c}
                  </motion.span>
                ))}
              </div>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function Education() {
  const timelineRef = useRef(null)
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 85%', 'end 65%'],
  })
  const lineHeight = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])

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
            <div className="page-tag">Education</div>
          </motion.div>
          <motion.h1 className="page-title" initial="hidden" animate="visible" variants={fadeUp} custom={0.2}>
            Where I've <em className="italic">learned.</em>
          </motion.h1>
          <motion.p className="page-desc" initial="hidden" animate="visible" variants={fadeUp} custom={0.3}>
            From school foundations at Kendriya Vidyalaya to postgraduate research at IIT Kharagpur —
            a journey driven by curiosity and a love for building things from scratch.
          </motion.p>
        </div>
      </div>

      <section className="section">
        <div className="section-inner">
          <div ref={timelineRef} className="tl-container" style={{ '--date-col': `${DATE_COL}px` }}>
            {/* Static background line */}
            <div className="tl-line-bg" />
            {/* Animated accent line */}
            <motion.div className="tl-line-accent" style={{ height: lineHeight }} />

            {education.map((item, i) => (
              <EduEntry key={item.id} item={item} index={i} isLast={i === education.length - 1} />
            ))}
          </div>
        </div>
      </section>

      <style>{`
        .tl-container {
          position: relative;
        }
        .tl-line-bg {
          position: absolute;
          left: calc(var(--date-col) + 20px);
          top: 0; bottom: 0;
          width: 1px;
          background: var(--border);
          z-index: 0;
        }
        .tl-line-accent {
          position: absolute;
          left: calc(var(--date-col) + 20px);
          top: 0;
          width: 1px;
          background: linear-gradient(to bottom, var(--accent), var(--accent-dim));
          transform-origin: top;
          z-index: 1;
        }
        .tl-row {
          display: grid;
          grid-template-columns: var(--date-col) 40px 1fr;
          position: relative;
        }
        .tl-date {
          text-align: right;
          padding-right: 0;
          padding-top: 0.35rem;
        }
        .tl-dot-col {
          display: flex;
          justify-content: center;
          padding-top: 0;
        }

        @media (max-width: 900px) {
          .tl-line-bg { left: 9px; background: rgba(255,255,255,0.1); }
          .tl-line-accent { left: 9px; }
          .tl-row { grid-template-columns: 20px 1fr; }
          .tl-date { display: none; }
          .tl-dot-col { padding-top: 0.35rem; justify-content: center; }
        }
      `}</style>
    </motion.main>
  )
}
