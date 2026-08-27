import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import HeroAboutWrapper from './components/HeroAboutWrapper/HeroAboutWrapper';
import AccordionGallery from './components/AccordionGallery/AccordionGallery';
import SkillsWall from './components/SkillsWall/SkillsWall';
import Contact from './components/Contact/Contact';
import Navigation from './components/Layout/Navigation';
import './index.css';

gsap.registerPlugin(ScrollTrigger);

function App() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });

    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove((time) => lenis.raf(time * 1000));
      lenis.destroy();
    };
  }, []);

  return (
    <>
      <Navigation />
      <main>
        <HeroAboutWrapper />
        <AccordionGallery />
        <SkillsWall />
        <Contact />
      </main>
    </>
  );
}

export default App;
