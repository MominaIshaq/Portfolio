import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import styles from './Hero.module.css';

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      // Entrance animation
      tl.fromTo(textRef.current, 
        { y: 150, opacity: 0, clipPath: 'inset(100% 0 0 0)' },
        { y: 0, opacity: 1, clipPath: 'inset(0% 0 0 0)', duration: 1.5, ease: 'power4.out', delay: 0.2 }
      );

      // Scroll out animation
      gsap.to(textRef.current, {
        y: -300,
        opacity: 0,
        scale: 0.9,
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        },
        immediateRender: false
      });
      
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className={styles.heroContainer}>
      <div className={styles.backgroundTextContainer}>
        <h1 ref={textRef} className={styles.giantText}>
          <span className={styles.textLine}>MOMINA</span>
          <span className={styles.textLine}>ISHAQ</span>
        </h1>
      </div>

      <div className={styles.metadata}>
        <div className={styles.metaCol}>
          <span className="red-text">WEB DESIGNER</span>
          <span>DIGITAL CREATOR</span>
        </div>
        <div className={styles.metaColRight}>
          <span>AVAILABLE FOR FREELANCE</span>
          <span className={styles.star}>✦</span>
        </div>
      </div>
    </section>
  );
}
