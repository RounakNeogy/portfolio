import { Link } from 'react-router-dom'
import { contact } from '../data/index.js'

export default function Footer() {
  return (
    <footer style={{
      padding: '2rem 3rem',
      borderTop: '1px solid var(--border)',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '1rem',
    }}>
      <div style={{ fontSize: '0.85rem', color: 'var(--text-dim)', lineHeight: '1.8' }}>
        <a href={`tel:${contact.phone}`} style={{ display: 'block', transition: 'color 0.3s' }}
          onMouseEnter={e => e.target.style.color = 'var(--text)'}
          onMouseLeave={e => e.target.style.color = 'var(--text-dim)'}
        >
          {contact.phone}
        </a>
        <a href={`mailto:${contact.email}`} style={{ display: 'block', transition: 'color 0.3s' }}
          onMouseEnter={e => e.target.style.color = 'var(--text)'}
          onMouseLeave={e => e.target.style.color = 'var(--text-dim)'}
        >
          {contact.email}
        </a>
      </div>

      <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', textAlign: 'center' }}>
        Designed &amp; Developed<br />
        by{' '}
        <Link to="/" style={{ color: 'var(--text-mid)', transition: 'color 0.3s' }}
          onMouseEnter={e => e.target.style.color = 'var(--accent)'}
          onMouseLeave={e => e.target.style.color = 'var(--text-mid)'}
        >
          Rounak Neogy
        </Link>
      </div>

      <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', textAlign: 'right' }}>
        All rights reserved.<br />
        Rounak Neogy © 2025
      </div>

      <style>{`
        @media (max-width: 600px) {
          footer { flex-direction: column; text-align: center; }
          footer > div { text-align: center !important; }
        }
      `}</style>
    </footer>
  )
}
