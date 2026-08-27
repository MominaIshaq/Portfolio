import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import styles from './SkillsWall.module.css';

gsap.registerPlugin(ScrollTrigger);

const SKILLS_DATA = [
  {
    id: 1,
    title: 'FRONTEND',
    skills: ['React', 'JavaScript', 'TypeScript', 'Vite', 'Tailwind CSS']
  },
  {
    id: 2,
    title: '3D',
    skills: ['Three.js', 'React Three Fiber', 'Drei', 'WebGL']
  },
  {
    id: 3,
    title: 'MOTION',
    skills: ['GSAP', 'ScrollTrigger', 'Framer Motion', 'Lenis']
  },
  {
    id: 4,
    title: 'DESIGN',
    skills: ['UI/UX', 'Visual Design', 'Typography', 'Graphic Design']
  }
];

export default function SkillsWall() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const introRef = useRef<HTMLDivElement>(null);
  const whatRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef<HTMLDivElement>(null);
  const chaptersRef = useRef<(HTMLDivElement | null)[]>([]);

  // Mouse Parallax State
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Normalize mouse pos from -1 to 1
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      setMousePos({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(min-width: 768px)', () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: '+=7000', // Long scroll for generous pacing
          scrub: 1,
          pin: true,
          anticipatePin: 1
        }
      });

      // 0. INTRO SEQUENCE (CAPABILITIES -> WHAT I BUILD)
      gsap.set(introRef.current, { opacity: 1, scale: 1, filter: 'blur(0px)', z: 0 });
      gsap.set(whatRef.current, { opacity: 0, scale: 0.8, filter: 'blur(20px)', z: -500 });
      
      tl.to(introRef.current, {
        opacity: 0,
        scale: 1.2,
        filter: 'blur(30px)',
        duration: 1,
        ease: 'power2.inOut'
      })
      .to(whatRef.current, {
        opacity: 1,
        scale: 1,
        filter: 'blur(0px)',
        z: 0,
        duration: 1,
        ease: 'power2.out'
      }, '-=0.5')
      .to(whatRef.current, {
        opacity: 0,
        scale: 0.8,
        filter: 'blur(30px)',
        z: -1000, // drift backward
        duration: 1.5,
        ease: 'power2.in'
      });

      // 1-4. CAPABILITIES CHAPTERS
      chaptersRef.current.forEach((chapter) => {
        if (!chapter) return;
        
        const title = chapter.querySelector(`.${styles.mainTitle}`);
        const number = chapter.querySelector(`.${styles.chapterNumber}`);
        const list = chapter.querySelector(`.${styles.subSkillsList}`);

        // Initial hidden state (pulled forward, heavily blurred)
        gsap.set(chapter, { opacity: 0, z: 1500, scale: 1.5 });
        gsap.set([title, number, list], { filter: 'blur(40px)' });

        // Pull forward, become sharp
        tl.to(chapter, {
          opacity: 1,
          z: 0,
          scale: 1,
          duration: 1.5,
          ease: 'power3.out'
        }, '+=0.2');

        tl.to([title, number, list], {
          filter: 'blur(0px)',
          duration: 1.5,
          ease: 'power3.out'
        }, '<');

        // Hold and stretch subtly
        tl.to(chapter, {
          z: -50,
          scale: 0.98,
          duration: 1.5, // Hold duration
          ease: 'none'
        });

        // Drift backward into Z-space and dissolve
        tl.to(chapter, {
          opacity: 0,
          z: -1000,
          scale: 0.8,
          duration: 1.5,
          ease: 'power2.in'
        });

        tl.to([title, number, list], {
          filter: 'blur(40px)',
          duration: 1.5,
          ease: 'power2.in'
        }, '<');
      });

      // 5. CLOSING STATEMENT
      gsap.set(closingRef.current, { opacity: 0, scale: 1.2, z: 500, filter: 'blur(20px)' });
      
      tl.to(closingRef.current, {
        opacity: 1,
        scale: 1,
        z: 0,
        filter: 'blur(0px)',
        duration: 1.5,
        ease: 'power2.out'
      }, '+=0.2');

      // Small hold at the end of the pin
      tl.to(closingRef.current, {
        scale: 0.98,
        duration: 1,
        ease: 'none'
      });
    });

    // Mobile fallback just uses standard stacking or simplified timeline
    mm.add('(max-width: 767px)', () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: '+=4000',
          scrub: 1,
          pin: true
        }
      });

      // Simplified mobile timeline (opacity + simple scale)
      tl.to(introRef.current, { opacity: 0, duration: 1 });
      
      chaptersRef.current.forEach((chapter) => {
        if (!chapter) return;
        gsap.set(chapter, { opacity: 0, scale: 0.9 });
        tl.to(chapter, { opacity: 1, scale: 1, duration: 1 })
          .to(chapter, { opacity: 0, scale: 1.1, duration: 1 }, '+=1');
      });
      
      gsap.set(closingRef.current, { opacity: 0 });
      tl.to(closingRef.current, { opacity: 1, duration: 1 });
    });

    return () => mm.revert();
  }, []);

  return (
    <section id="capabilities" ref={sectionRef} className={styles.skillsSection}>
      <div ref={containerRef} className={styles.pinContainer}>
        
        {/* Intro */}
        <div className={styles.chapterWrapper}>
          <div ref={introRef} className={styles.introChapter}>
            CAPABILITIES
          </div>
          <div ref={whatRef} className={styles.whatChapter}>
            WHAT I BUILD
          </div>
        </div>

        {/* Chapters */}
        {SKILLS_DATA.map((chapter, index) => (
          <div 
            key={chapter.id} 
            ref={el => { chaptersRef.current[index] = el; }} 
            className={styles.chapterWrapper}
          >
            {/* Extremely subtle mouse parallax */}
            <div 
              className={styles.parallaxWrapper}
              style={{
                transform: `translate(${mousePos.x * -10}px, ${mousePos.y * -10}px) rotateX(${mousePos.y * -2}deg) rotateY(${mousePos.x * 2}deg)`
              }}
            >
              <div className={styles.chapterNumber}>
                0{chapter.id}
              </div>
              
              <div className={styles.mainTitle}>
                {chapter.title}
              </div>

              <div className={styles.subSkillsList}>
                <div className={styles.subSkillsLine}></div>
                {chapter.skills.map((skill, i) => (
                  <div key={i} className={styles.subSkillItem}>
                    {skill}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}

        {/* Closing Statement */}
        <div className={styles.chapterWrapper}>
          <div ref={closingRef} className={styles.closingChapter}>
            I turn ideas into interactive experiences.
          </div>
        </div>

      </div>
    </section>
  );
}
