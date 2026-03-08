import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { projects, experience, skills, achievements, stats, faq, contact } from '../data/index.js'
import profileImage from '../assets/profile_image.png'

/* ── animation helpers ── */
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (delay = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1], delay },
  }),
}

const staggerParent = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
}

const childFade = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
}

/* ── subcomponents ── */
function ProjectCard({ project, delay = 0 }) {
  const [hovered, setHovered] = useState(false)
  return (
    <motion.div
      className="project-card"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-60px' }}
      variants={fadeUp}
      custom={delay}
      animate={{ y: hovered ? -6 : 0, transition: { duration: 0.3 } }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
    >
      <div className="project-num">{project.num}</div>
      <div className="project-label">{project.label}</div>
      <div className="project-name">{project.name}</div>
      <p className="project-desc">{project.desc}</p>
      <ul className="project-highlights">
        {project.highlights.slice(0, 3).map((h, i) => <li key={i}>{h}</li>)}
      </ul>
      <div className="project-stack">
        {project.stack.map(s => <span key={s}>{s}</span>)}
      </div>
      <div style={{ marginTop: '1.5rem', paddingTop: '1.2rem', borderTop: '1px solid var(--border)' }}>
        <Link
          to={`/projects/${project.id}`}
          className="view-more"
          style={{ fontSize: '0.78rem' }}
        >
          View Full Details →
        </Link>
      </div>
    </motion.div>
  )
}

function ExpItem({ item, delay = 0 }) {
  return (
    <motion.div
      className="exp-item"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-60px' }}
      variants={fadeUp}
      custom={delay}
    >
      <div>
        <div className="exp-period">{item.period}</div>
        <div style={{ marginTop: '0.5rem', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-dim)' }}>
          {item.type}
        </div>
      </div>
      <div>
        <div className="exp-role">{item.role}</div>
        <div className="exp-company">{item.company} · {item.location}</div>
        <ul className="exp-details">
          {item.details.slice(0, 3).map((d, i) => <li key={i}>{d}</li>)}
        </ul>
        <div className="exp-tech">
          {item.tech.map(t => <span key={t}>{t}</span>)}
        </div>
      </div>
    </motion.div>
  )
}

function FaqAccordion() {
  const [openId, setOpenId] = useState(null)
  return (
    <div className="faq-list">
      {faq.map((item, i) => (
        <motion.div
          key={item.id}
          className={`faq-item${openId === item.id ? ' active' : ''}`}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
          variants={fadeUp}
          custom={i * 0.08}
        >
          <button className="faq-question" onClick={() => setOpenId(openId === item.id ? null : item.id)}>
            {item.q}
            <span className="faq-icon">+</span>
          </button>
          <motion.div
            initial={false}
            animate={{ height: openId === item.id ? 'auto' : 0, opacity: openId === item.id ? 1 : 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            style={{ overflow: 'hidden' }}
          >
            <p className="faq-answer">{item.a}</p>
          </motion.div>
        </motion.div>
      ))}
    </div>
  )
}

/* ── main page ── */
export default function Home() {
  return (
    <main>

      {/* ── HERO ── */}
      <section style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: 'calc(var(--nav-h) + 4rem) 3rem 4rem',
        position: 'relative',
        maxWidth: '1200px',
        margin: '0 auto',
      }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          style={{
            fontSize: '0.78rem',
            textTransform: 'uppercase',
            letterSpacing: '0.16em',
            color: 'var(--text-dim)',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
          }}
        >
          <span style={{ display: 'block', width: 40, height: 1, background: 'var(--text-dim)', flexShrink: 0 }} />
          Software Engineer &amp; Systems Builder
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
          style={{
            fontFamily: 'var(--serif)',
            fontWeight: 400,
            fontSize: 'clamp(3rem, 7vw, 6.5rem)',
            lineHeight: 1.05,
            letterSpacing: '-0.03em',
            maxWidth: '900px',
            marginBottom: '2rem',
          }}
        >
          I build systems that are <em style={{ fontStyle: 'italic', color: 'var(--accent)' }}>fast,</em>
          <br />
          <em style={{ fontStyle: 'italic', color: 'var(--accent)' }}>reliable,</em>
          {' '}and built to last.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
          style={{
            fontSize: '1.1rem',
            color: 'var(--text-mid)',
            maxWidth: '520px',
            lineHeight: 1.75,
            marginBottom: '3rem',
            fontWeight: 300,
          }}
        >
          SDE-II turned M.Tech researcher at IIT Kharagpur — passionate about backend engineering,
          concurrent systems, and writing software that works at scale.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}
        >
          <Link to="/contact" className="btn-primary">Get in Touch</Link>
          <Link to="/projects" className="btn-outline">View Projects</Link>
        </motion.div>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9 }}
          style={{
            marginTop: '4rem',
            display: 'flex',
            justifyContent: 'space-between',
            gap: '1rem',
            paddingTop: '2rem',
            borderTop: '1px solid var(--border)',
            flexWrap: 'wrap',
          }}
        >
          {[
            { label: 'Experience', value: '2+ Years', highlight: false },
            { label: 'GATE CSE 2025', value: 'AIR 268', highlight: true },
            { label: 'M.Tech CGPA', value: '9.48 / 10', highlight: false },
            { label: 'Status', value: 'Open to Work', highlight: true },
          ].map(({ label, value, highlight }) => (
            <div key={label} style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
              <span style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--text-dim)' }}>
                {label}
              </span>
              <span style={{ fontSize: '1.1rem', fontWeight: 500, color: highlight ? 'var(--accent)' : 'var(--text)' }}>
                {value}
              </span>
            </div>
          ))}
        </motion.div>

        {/* Scroll indicator */}
        <div style={{ position: 'absolute', bottom: '2.5rem', left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
          <div className="scroll-line" />
        </div>
      </section>

      {/* ── ABOUT ── */}
      <section className="section border-top" id="about">
        <div className="section-inner">
          <motion.div
            className="section-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={fadeUp}
          >
            <div>
              <div className="section-label">About</div>
              <h2 className="section-title">A builder at heart.</h2>
            </div>
            <p className="section-subtitle">
              From shipping production systems to building terminals from scratch — I care about how things work under the hood.
            </p>
          </motion.div>

          {/* 3-column: photo | text | stats */}
          <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr 1fr', gap: '4rem', alignItems: 'start' }}
            className="about-grid-full">

            {/* Profile photo */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
              variants={fadeUp}
              custom={0.05}
              style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}
            >
              {/* Avatar card */}
              <div style={{
                width: '100%',
                aspectRatio: '3/4',
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: '16px',
                overflow: 'hidden',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'flex-end',
              }}>
                {/* Profile photo */}
                <img
                  src={profileImage}
                  alt="Rounak Neogy"
                  style={{
                    position: 'absolute', inset: 0,
                    width: '100%', height: '100%',
                    objectFit: 'cover', objectPosition: 'center 15%',
                  }}
                />
                {/* Bottom label */}
                <div style={{
                  position: 'relative', zIndex: 2,
                  width: '100%', padding: '1rem 1.2rem',
                  background: 'linear-gradient(to top, rgba(0,0,0,0.7) 60%, transparent)',
                  display: 'flex',
                }}>
                  <span style={{
                    display: 'inline-block',
                    background: 'var(--accent)',
                    color: '#0a0a0a',
                    fontSize: '0.72rem', fontWeight: 700,
                    textTransform: 'uppercase', letterSpacing: '0.1em',
                    padding: '0.25rem 0.6rem',
                    borderRadius: '4px',
                  }}>
                    Rounak Neogy · IIT KGP
                  </span>
                </div>
              </div>

              {/* Open to work badge */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: '0.6rem',
                padding: '0.7rem 1rem',
                background: 'rgba(201,255,87,0.05)',
                border: '1px solid rgba(201,255,87,0.12)',
                borderRadius: '10px',
                fontSize: '0.8rem', color: 'var(--accent)',
              }}>
                <span className="contact-dot" />
                Open to Opportunities
              </div>
            </motion.div>

            {/* About text */}
            <motion.div
              className="about-text"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
              variants={fadeUp}
              custom={0.1}
            >
              <p>
                I spent <strong>2+ years as a Software Engineer II at RMGX Technologies</strong>, building scalable backend services for carrier shipping integrations serving <strong>5,000+ users</strong>, optimizing MySQL queries from 60s to 1s, and automating document pipelines at scale.
              </p>
              <p>
                Before that, I interned at <strong>Lexmark</strong>, building full-stack services with Spring Boot and React for 1,000+ staff — replacing manual Excel workflows with structured APIs.
              </p>
              <p>
                Now I'm pursuing my <strong>M.Tech in Computer Science at IIT Kharagpur</strong> (9.48 CGPA), going deeper into concurrent systems, low-level programming, and machine learning. I secured <strong>GATE CSE AIR 268</strong> — top 0.16% among 170K+ candidates — while working full-time.
              </p>
            </motion.div>

            {/* Stats */}
            <motion.div
              className="about-stats"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
              variants={staggerParent}
              custom={0.2}
            >
              {stats.map(s => (
                <motion.div key={s.number} className="stat-card" variants={childFade}>
                  <div className="stat-number">{s.number}</div>
                  <div className="stat-desc">{s.desc}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* Current Education card */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={fadeUp}
            custom={0.3}
            style={{ marginTop: '3rem', paddingTop: '3rem', borderTop: '1px solid var(--border)' }}
          >
            <div className="section-label" style={{ marginBottom: '1.5rem' }}>Currently Studying</div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1.5rem',
              padding: '2rem',
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: '14px',
              position: 'relative',
              overflow: 'hidden',
            }}>
              {/* Accent top bar */}
              <div style={{
                position: 'absolute',
                top: 0, left: 0, right: 0,
                height: '2px',
                background: 'linear-gradient(90deg, var(--accent), var(--accent-dim))',
              }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <div style={{
                  width: 44, height: 44,
                  borderRadius: '10px',
                  background: 'rgba(201,255,87,0.07)',
                  border: '1px solid rgba(201,255,87,0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.1rem',
                  flexShrink: 0,
                }}>
                  ◆
                </div>
                <div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 500, marginBottom: '0.2rem' }}>
                    M.Tech — Computer Science
                  </div>
                  <div style={{ color: 'var(--accent)', fontSize: '0.9rem', marginBottom: '0.3rem' }}>
                    IIT Kharagpur
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-dim)' }}>
                    2025 — Present · CGPA 9.48 / 10
                  </div>
                </div>
              </div>
              <Link to="/education" className="view-more" style={{ flexShrink: 0 }}>
                View Education →
              </Link>
            </div>
          </motion.div>

        </div>
      </section>

      {/* ── PROJECTS PREVIEW ── */}
      <section className="section border-top">
        <div className="section-inner">
          <div className="section-header">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
              variants={fadeUp}
            >
              <div className="section-label">Projects</div>
              <h2 className="section-title">Things I've built.</h2>
            </motion.div>
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <Link to="/projects" className="view-more">View All Projects →</Link>
            </motion.div>
          </div>

          <div className="projects-grid">
            {projects.slice(0, 2).map((p, i) => (
              <ProjectCard key={p.id} project={p} delay={i * 0.1} />
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3, duration: 0.6 }}
            style={{ marginTop: '2.5rem', textAlign: 'center' }}
          >
            <Link to="/projects" className="btn-ghost">
              See All Projects →
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ── EXPERIENCE PREVIEW ── */}
      <section className="section border-top">
        <div className="section-inner">
          <div className="section-header">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
              variants={fadeUp}
            >
              <div className="section-label">Experience</div>
              <h2 className="section-title">Where I've worked.</h2>
            </motion.div>
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <Link to="/experience" className="view-more">Full Timeline →</Link>
            </motion.div>
          </div>

          <div className="exp-timeline">
            {experience.map((e, i) => (
              <ExpItem key={e.id} item={e} delay={i * 0.1} />
            ))}
          </div>
        </div>
      </section>

      {/* ── SKILLS SNAPSHOT ── */}
      <section className="section border-top">
        <div className="section-inner">
          <div className="section-header">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
              variants={fadeUp}
            >
              <div className="section-label">Skills</div>
              <h2 className="section-title">What I work with.</h2>
            </motion.div>
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <Link to="/skills" className="view-more">View All Skills →</Link>
            </motion.div>
          </div>

          <motion.div
            className="skills-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerParent}
          >
            {Object.entries(skills).map(([group, tags]) => (
              <motion.div key={group} className="skill-group" variants={childFade}>
                <h3>{group}</h3>
                <div className="skill-tags">
                  {tags.map(t => <span key={t}>{t}</span>)}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── ACHIEVEMENTS ── */}
      <section className="section border-top">
        <div className="section-inner">
          <div className="section-header">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
              variants={fadeUp}
            >
              <div className="section-label">Achievements</div>
              <h2 className="section-title">Milestones.</h2>
            </motion.div>
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <Link to="/achievements" className="view-more">View All →</Link>
            </motion.div>
          </div>

          <motion.div
            className="ach-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerParent}
          >
            {achievements.map(a => (
              <motion.div key={a.id} className="ach-card" variants={childFade}>
                <span className="ach-icon">{a.icon}</span>
                <div className="ach-title">{a.title}</div>
                <div className="ach-desc">{a.desc}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="section border-top">
        <div className="section-inner">
          <motion.div
            className="section-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={fadeUp}
          >
            <div>
              <div className="section-label">FAQ</div>
              <h2 className="section-title">Common questions.</h2>
            </div>
          </motion.div>
          <FaqAccordion />
        </div>
      </section>

      {/* ── CONTACT CTA ── */}
      <section className="section contact-cta">
        <div className="section-inner" style={{ padding: '3rem 0' }}>
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={fadeUp}
            style={{ textAlign: 'center' }}
          >
            <h2 className="contact-heading">
              <span className="dim">Interested in what we can</span>{' '}
              build{' '}
              <span className="green">together?</span>
            </h2>
            <p className="contact-sub">
              I'm open to opportunities in backend engineering, systems programming, and ML engineering. Let's talk.
            </p>
            <div className="contact-ctas-row">
              <Link to="/contact" className="btn-primary">Get in Touch</Link>
              <a href={contact.linkedin} className="btn-outline" target="_blank" rel="noreferrer">LinkedIn</a>
              <a href={contact.github} className="btn-outline" target="_blank" rel="noreferrer">GitHub</a>
            </div>
            <div className="contact-status">
              <span className="contact-dot" />
              Open to Opportunities
            </div>
          </motion.div>
        </div>
      </section>

    </main>
  )
}
