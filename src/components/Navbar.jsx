import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'

const navLinks = [
  { label: 'About', to: '/#about' },
  { label: 'Experience', to: '/experience' },
  { label: 'Education', to: '/education' },
  { label: 'Projects', to: '/projects' },
  { label: 'Skills', to: '/skills' },
  { label: 'Achievements', to: '/achievements' },
  { label: 'Contact', to: '/contact' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  const isActive = (to) => {
    if (to.startsWith('/#')) return location.pathname === '/'
    return location.pathname === to
  }

  return (
    <>
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        style={{
          position: 'fixed',
          top: 0, left: 0, right: 0,
          zIndex: 1000,
          padding: '0 3rem',
          height: 'var(--nav-h)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: scrolled ? 'rgba(10,10,10,0.92)' : 'rgba(10,10,10,0.6)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: scrolled ? '1px solid var(--border)' : '1px solid transparent',
          transition: 'background 0.4s, border-color 0.4s',
        }}
      >
        {/* Logo */}
        <Link to="/" style={{ fontFamily: 'var(--serif)', fontSize: '1.35rem', letterSpacing: '-0.02em' }}>
          rounak<span style={{ color: 'var(--accent)' }}>.</span>
        </Link>

        {/* Desktop Links */}
        <div style={{ display: 'flex', gap: '2.5rem', alignItems: 'center' }} className="nav-desktop">
          {navLinks.map(({ label, to }) => (
            <Link
              key={label}
              to={to}
              style={{
                fontSize: '0.8rem',
                fontWeight: 400,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: isActive(to) ? 'var(--text)' : 'var(--text-dim)',
                transition: 'color 0.3s',
                position: 'relative',
                paddingBottom: '4px',
              }}
              className="nav-link"
            >
              {label}
              {isActive(to) && (
                <motion.span
                  layoutId="nav-indicator"
                  style={{
                    position: 'absolute',
                    bottom: 0, left: 0, right: 0,
                    height: '1px',
                    background: 'var(--accent)',
                  }}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
            </Link>
          ))}
          <a
            href="/Rounak_Neogy_Resume.pdf"
            download="Rounak_Neogy_Resume.pdf"
            className="nav-resume"
            style={{
              fontSize: '0.76rem',
              padding: '0.5rem 1.2rem',
              border: '1px solid var(--border)',
              borderRadius: '100px',
              color: 'var(--text)',
              transition: 'all 0.3s',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              whiteSpace: 'nowrap',
            }}
            onMouseEnter={e => {
              e.target.style.background = 'var(--accent)'
              e.target.style.color = 'var(--bg)'
              e.target.style.borderColor = 'var(--accent)'
            }}
            onMouseLeave={e => {
              e.target.style.background = 'transparent'
              e.target.style.color = 'var(--text)'
              e.target.style.borderColor = 'var(--border)'
            }}
          >
            Resume
          </a>
        </div>

        {/* Mobile Hamburger */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="nav-hamburger"
          style={{
            display: 'none',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '0.5rem',
            flexDirection: 'column',
            gap: '5px',
          }}
          aria-label="Toggle menu"
        >
          <motion.span
            animate={menuOpen ? { rotate: 45, y: 8 } : { rotate: 0, y: 0 }}
            style={{ display: 'block', width: 24, height: 1.5, background: 'var(--text)' }}
          />
          <motion.span
            animate={menuOpen ? { opacity: 0 } : { opacity: 1 }}
            style={{ display: 'block', width: 24, height: 1.5, background: 'var(--text)' }}
          />
          <motion.span
            animate={menuOpen ? { rotate: -45, y: -8 } : { rotate: 0, y: 0 }}
            style={{ display: 'block', width: 24, height: 1.5, background: 'var(--text)' }}
          />
        </button>
      </motion.nav>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'fixed',
              top: 'var(--nav-h)',
              left: 0, right: 0,
              zIndex: 999,
              background: 'rgba(10,10,10,0.97)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              borderBottom: '1px solid var(--border)',
              padding: '2rem 1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0',
            }}
          >
            {navLinks.map(({ label, to }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05, duration: 0.3 }}
              >
                <Link
                  to={to}
                  style={{
                    display: 'block',
                    padding: '1rem 0',
                    borderBottom: '1px solid var(--border)',
                    fontSize: '1rem',
                    fontWeight: 400,
                    color: isActive(to) ? 'var(--accent)' : 'var(--text-mid)',
                    letterSpacing: '0.04em',
                  }}
                >
                  {label}
                </Link>
              </motion.div>
            ))}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}
            >
              <a href="/Rounak_Neogy_Resume.pdf" download="Rounak_Neogy_Resume.pdf" className="btn-primary" style={{ display: 'inline-flex' }}>
                Download Resume
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @media (max-width: 900px) {
          .nav-desktop { display: none !important; }
          .nav-hamburger { display: flex !important; }
        }
        .nav-link:hover { color: var(--text) !important; }
      `}</style>
    </>
  )
}
