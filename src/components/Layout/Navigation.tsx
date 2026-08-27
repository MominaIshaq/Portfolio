import { useState } from 'react';
import styles from './Navigation.module.css';

export default function Navigation() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <nav className={styles.navContainer}>
      <div className={styles.logo}>
        MOMINA ISHAQ
      </div>
      
      {/* Desktop Menu */}
      <div className={styles.navLinks}>
        <a href="#about" className={styles.navLink}>About</a>
        <a href="#work" className={styles.navLink}>Work</a>
        <a href="#capabilities" className={styles.navLink}>Capabilities</a>
        <a href="#contact" className={styles.navLink}>Contact</a>
      </div>

      {/* Mobile Hamburger Icon */}
      <button 
        className={`${styles.hamburger} ${isMobileMenuOpen ? styles.hamburgerOpen : ''}`}
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      >
        <span className={styles.hamburgerLine}></span>
        <span className={styles.hamburgerLine}></span>
        <span className={styles.hamburgerLine}></span>
      </button>

      {/* Mobile Menu Overlay */}
      <div className={`${styles.mobileMenu} ${isMobileMenuOpen ? styles.mobileMenuOpen : ''}`}>
        <a href="#about" onClick={() => setIsMobileMenuOpen(false)} className={styles.mobileNavLink}>About</a>
        <a href="#work" onClick={() => setIsMobileMenuOpen(false)} className={styles.mobileNavLink}>Work</a>
        <a href="#capabilities" onClick={() => setIsMobileMenuOpen(false)} className={styles.mobileNavLink}>Capabilities</a>
        <a href="#contact" onClick={() => setIsMobileMenuOpen(false)} className={styles.mobileNavLink}>Contact</a>
      </div>
    </nav>
  );
}
