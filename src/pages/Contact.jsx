import { useState } from 'react'
import { motion } from 'framer-motion'
import emailjs from '@emailjs/browser'
import { contact } from '../data/index.js'

const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (delay = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1], delay },
  }),
}

const inputStyle = {
  width: '100%',
  padding: '1rem 1.2rem',
  background: 'var(--bg-card)',
  border: '1px solid var(--border)',
  borderRadius: '10px',
  color: 'var(--text)',
  fontSize: '0.95rem',
  fontFamily: 'var(--sans)',
  outline: 'none',
  transition: 'border-color 0.3s',
}

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [focused, setFocused] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState(null)

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async e => {
    e.preventDefault()
    setSending(true)
    setError(null)
    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          name: form.name,
          email: form.email,
          subject: form.subject || 'Portfolio Inquiry',
          message: form.message,
        },
        EMAILJS_PUBLIC_KEY,
      )
      setSubmitted(true)
    } catch (err) {
      setError('Failed to send. Please try again or email me directly.')
    } finally {
      setSending(false)
    }
  }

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
            <div className="page-tag">Contact</div>
          </motion.div>
          <motion.h1 className="page-title" initial="hidden" animate="visible" variants={fadeUp} custom={0.2}>
            Let's build something <em className="italic">together.</em>
          </motion.h1>
          <motion.p className="page-desc" initial="hidden" animate="visible" variants={fadeUp} custom={0.3}>
            Open to backend engineering, systems programming, and ML engineering roles.
            Don't hesitate to reach out.
          </motion.p>
        </div>
      </div>

      <section className="section">
        <div className="section-inner">
          <div className="contact-layout" style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '5rem', alignItems: 'start' }}>

            {/* Left: contact info */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
              variants={fadeUp}
              custom={0.1}
            >
              <div className="section-label" style={{ marginBottom: '2rem' }}>Get in Touch</div>

              {/* Status badge */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5, duration: 0.5 }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  padding: '0.6rem 1.2rem',
                  background: 'rgba(201,255,87,0.06)',
                  border: '1px solid rgba(201,255,87,0.15)',
                  borderRadius: '100px',
                  fontSize: '0.82rem',
                  color: 'var(--accent)',
                  marginBottom: '2.5rem',
                }}
              >
                <span className="contact-dot" />
                Open to Opportunities
              </motion.div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '3rem' }}>
                {[
                  { label: 'Email', value: contact.email, href: `mailto:${contact.email}` },
                  { label: 'Phone', value: contact.phone, href: `tel:${contact.phone}` },
                  { label: 'Location', value: 'IIT Kharagpur, India', href: null },
                ].map(({ label, value, href }) => (
                  <div key={label}>
                    <div style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-dim)', marginBottom: '0.3rem' }}>
                      {label}
                    </div>
                    {href ? (
                      <a
                        href={href}
                        style={{ fontSize: '0.95rem', color: 'var(--text-mid)', transition: 'color 0.3s' }}
                        onMouseEnter={e => e.target.style.color = 'var(--accent)'}
                        onMouseLeave={e => e.target.style.color = 'var(--text-mid)'}
                      >
                        {value}
                      </a>
                    ) : (
                      <span style={{ fontSize: '0.95rem', color: 'var(--text-mid)' }}>{value}</span>
                    )}
                  </div>
                ))}
              </div>

              {/* Social links */}
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '2rem' }}>
                <div style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-dim)', marginBottom: '1rem' }}>
                  Social
                </div>
                <div style={{ display: 'flex', gap: '0.8rem' }}>
                  {[
                    { label: 'GitHub', href: contact.github },
                    { label: 'LinkedIn', href: contact.linkedin },
                  ].map(s => (
                    <motion.a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      whileHover={{ scale: 1.04, borderColor: 'var(--accent)', color: 'var(--accent)' }}
                      transition={{ duration: 0.2 }}
                      style={{
                        padding: '0.55rem 1.2rem',
                        border: '1px solid var(--border)',
                        borderRadius: '100px',
                        fontSize: '0.8rem',
                        color: 'var(--text-mid)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        display: 'inline-block',
                      }}
                    >
                      {s.label}
                    </motion.a>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Right: form */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
              variants={fadeUp}
              custom={0.2}
            >
              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  style={{
                    padding: '3rem',
                    background: 'var(--bg-card)',
                    border: '1px solid rgba(201,255,87,0.2)',
                    borderRadius: '16px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: '2rem', marginBottom: '1rem', color: 'var(--accent)' }}>✓</div>
                  <div style={{ fontFamily: 'var(--serif)', fontSize: '1.5rem', marginBottom: '0.5rem' }}>
                    Message sent!
                  </div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-dim)' }}>
                    Your email client should have opened. I'll get back to you soon.
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                  <div className="contact-form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem' }}>
                    {[
                      { name: 'name', label: 'Your Name', type: 'text', placeholder: 'Rounak Neogy' },
                      { name: 'email', label: 'Email Address', type: 'email', placeholder: 'hello@example.com' },
                    ].map(f => (
                      <div key={f.name}>
                        <label style={{ display: 'block', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-dim)', marginBottom: '0.5rem' }}>
                          {f.label}
                        </label>
                        <input
                          type={f.type}
                          name={f.name}
                          value={form[f.name]}
                          onChange={handleChange}
                          placeholder={f.placeholder}
                          required
                          style={{
                            ...inputStyle,
                            borderColor: focused === f.name ? 'var(--accent)' : 'var(--border)',
                          }}
                          onFocus={() => setFocused(f.name)}
                          onBlur={() => setFocused(null)}
                        />
                      </div>
                    ))}
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-dim)', marginBottom: '0.5rem' }}>
                      Subject
                    </label>
                    <input
                      type="text"
                      name="subject"
                      value={form.subject}
                      onChange={handleChange}
                      placeholder="Job opportunity / Collaboration / General inquiry"
                      style={{
                        ...inputStyle,
                        borderColor: focused === 'subject' ? 'var(--accent)' : 'var(--border)',
                      }}
                      onFocus={() => setFocused('subject')}
                      onBlur={() => setFocused(null)}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-dim)', marginBottom: '0.5rem' }}>
                      Message
                    </label>
                    <textarea
                      name="message"
                      value={form.message}
                      onChange={handleChange}
                      placeholder="Tell me about your project or opportunity..."
                      rows={6}
                      required
                      style={{
                        ...inputStyle,
                        resize: 'vertical',
                        minHeight: '140px',
                        borderColor: focused === 'message' ? 'var(--accent)' : 'var(--border)',
                      }}
                      onFocus={() => setFocused('message')}
                      onBlur={() => setFocused(null)}
                    />
                  </div>

                  {error && (
                    <div style={{ fontSize: '0.85rem', color: '#ff6b6b', marginTop: '0.25rem' }}>
                      {error}
                    </div>
                  )}
                  <motion.button
                    type="submit"
                    className="btn-primary"
                    whileHover={!sending ? { y: -2, boxShadow: '0 8px 30px rgba(201,255,87,0.15)' } : {}}
                    whileTap={{ scale: 0.98 }}
                    disabled={sending}
                    style={{ alignSelf: 'flex-start', marginTop: '0.5rem', opacity: sending ? 0.7 : 1, cursor: sending ? 'not-allowed' : 'pointer' }}
                  >
                    {sending ? 'Sending…' : 'Send Message'}
                  </motion.button>
                </form>
              )}
            </motion.div>

          </div>
        </div>
      </section>

      <style>{`
        @media (max-width: 900px) {
          .contact-layout { grid-template-columns: 1fr !important; gap: 3rem !important; }
          .contact-form-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </motion.main>
  )
}
