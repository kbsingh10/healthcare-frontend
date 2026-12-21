import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';

const LINKS = [
  ['/', 'Home'],
  ['/doctors', 'Doctors'],
  ['/departments', 'Departments'],
  ['/book', 'Book Appointment'],
  ['/my-appointments', 'My Appointments'],
  ['/about', 'About'],
  ['/contact', 'Contact'],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={close}>
          <img src="/logo.svg" alt="" width="36" height="36" />
          <span>MediCare Hospital</span>
        </Link>
        <button
          className="menu-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={open}
          onClick={() => setOpen(o => !o)}
        >
          {open ? '✕' : '☰'}
        </button>
        <nav className={`nav-links ${open ? 'open' : ''}`} aria-label="Main">
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={close}>
              {label}
            </NavLink>
          ))}
          <NavLink to="/admin" className="admin-link" onClick={close}>Admin</NavLink>
        </nav>
      </div>
    </header>
  );
}
