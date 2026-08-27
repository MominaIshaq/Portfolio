import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import styles from './About.module.css';

export default function About() {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Text reveal animation
      gsap.to(contentRef.current, {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 60%',
          toggleActions: 'play none none reverse'
        }
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="about" ref={containerRef} className={styles.aboutContainer}>
      <div className={styles.grid}>
        {/* Left Column: Empty on desktop (portrait lands here), hidden on mobile */}
        <div id="portrait-target" className={styles.leftColumn}></div>

        {/* Right Column: Text Content */}
        <div ref={contentRef} className={styles.rightColumn}>
          <h2 className={styles.heading}>DIGITAL<br />EXPERIENCES</h2>
          <p className={styles.paragraph}>
            {/* TODO: replace placeholder copy */}
            I build immersive web experiences where premium design meets high-performance technology. Blending editorial art direction with creative coding to push the boundaries of the digital landscape.
          </p>
        </div>
      </div>
    </section>
  );
}
