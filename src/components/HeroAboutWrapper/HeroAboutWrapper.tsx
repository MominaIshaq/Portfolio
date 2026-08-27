import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Hero from '../Hero/Hero';
import About from '../About/About';
import styles from './HeroAboutWrapper.module.css';

gsap.registerPlugin(ScrollTrigger);

export default function HeroAboutWrapper() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Create a matchMedia instance
      const mm = gsap.matchMedia();

      // Desktop Animation (>= 1024px)
      mm.add("(min-width: 1024px)", () => {
        // Initial entrance animation for portrait (shared with Hero text timing)
        gsap.fromTo(portraitRef.current,
          { scale: 1.1, opacity: 0, y: 50 },
          { scale: 1, opacity: 1, y: 0, duration: 2, ease: 'power3.out', delay: 0.3 }
        );

        // Scroll Scrub Animation
        gsap.to(portraitRef.current, {
          x: () => {
            const target = document.getElementById('portrait-target');
            if (!target) return 0;
            const targetRect = target.getBoundingClientRect();
            // Calculate center of the target grid column
            const targetCenter = targetRect.left + (targetRect.width / 2);
            // Current center is 50vw since portrait starts with left: 50%, translateX(-50%)
            const currentCenter = window.innerWidth / 2;
            return targetCenter - currentCenter;
          },
          y: '100vh', // Move exactly 100vh down to stay pinned in viewport during scroll
          rotation: -5,
          scale: () => {
            const target = document.getElementById('portrait-target');
            if (!target || !portraitRef.current) return 0.7;
            const targetWidth = target.getBoundingClientRect().width;
            const portraitWidth = portraitRef.current.offsetWidth || 1;
            // Force the portrait to be at most 95% of the column width so it never overflows
            const fitScale = (targetWidth * 0.95) / portraitWidth;
            // Cap it between 0.5 and 0.85 so it always looks proportional
            return Math.min(Math.max(fitScale, 0.5), 0.85);
          },
          scrollTrigger: {
            trigger: wrapperRef.current,
            start: 'top top',
            end: () => "+=" + window.innerHeight, // Scrub lasts for exactly 100vh
            scrub: 1,
            invalidateOnRefresh: true,
            onEnter: () => gsap.set(portraitRef.current, { willChange: 'transform' }),
            onLeave: () => gsap.set(portraitRef.current, { willChange: 'auto' }),
            onEnterBack: () => gsap.set(portraitRef.current, { willChange: 'transform' }),
            onLeaveBack: () => gsap.set(portraitRef.current, { willChange: 'auto' })
          }
        });
      });

      // Mobile / Tablet Fallback (< 1024px)
      mm.add("(max-width: 1023px)", () => {
        // Simple entrance
        gsap.fromTo(portraitRef.current,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 1.5, ease: 'power2.out', delay: 0.3 }
        );
      });

    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={wrapperRef} className={styles.wrapper}>
      <Hero />
      <About />
      
      {/* Shared Portrait Layer */}
      <div className={styles.sharedPortraitContainer}>
        <img 
          ref={portraitRef} 
          src="/portrait.png" 
          alt="Momina Ishaq" 
          className={styles.sharedPortrait} 
        />
      </div>
    </div>
  );
}
