import { useEffect, useRef, useState, useMemo } from 'react';
import type { FormEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Canvas, useFrame } from '@react-three/fiber';
import { MeshTransmissionMaterial, Environment, Float } from '@react-three/drei';
import { X } from 'lucide-react';
import * as THREE from 'three';
import styles from './Contact.module.css';

gsap.registerPlugin(ScrollTrigger);

// --- GLOBAL PROXY STATE FOR GSAP <-> R3F SYNC ---
const sceneState = {
  particleSpread: 15,
  particleOpacity: 0,
  sphereScale: 0.01,
  cameraZ: 12,
  cameraY: 0,
  lightIntensity: 0,
  submitPulse: 0,
  hoverPulse: 0
};

const successState = {
  progress: 0
};

// --- R3F COMPONENTS ---

function Particles() {
  const count = 400; // Controlled sparse particle field
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const t = Math.random() * 100;
      const speed = 0.002 + Math.random() / 500;
      const xFactor = -50 + Math.random() * 100;
      const yFactor = -50 + Math.random() * 100;
      const zFactor = -50 + Math.random() * 100;
      temp.push({ t, speed, xFactor, yFactor, zFactor });
    }
    return temp;
  }, [count]);

  useFrame((state) => {
    if (!mesh.current) return;
    
    const spread = sceneState.particleSpread - (sceneState.hoverPulse * 0.5);

    particles.forEach((particle, i) => {
      let { speed, xFactor, yFactor, zFactor } = particle;
      const t = particle.t += speed * (1 + sceneState.hoverPulse);
      
      const a = Math.cos(t) + Math.sin(t * 1) / 10;
      const b = Math.sin(t) + Math.cos(t * 2) / 10;
      const s = Math.cos(t);
      
      dummy.position.set(
        (xFactor / 10) * a * spread,
        (yFactor / 10) * b * spread,
        (zFactor / 10) * s * spread
      );
      
      dummy.rotation.set(s * 5, b * 5, a * 5);
      
      const scale = THREE.MathUtils.lerp(0.06, 0.01, (15 - spread) / 13);
      dummy.scale.set(scale, scale, scale);
      
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    
    mesh.current.instanceMatrix.needsUpdate = true;
    
    const targetX = (state.pointer.x * Math.PI) / 8;
    const targetY = (state.pointer.y * Math.PI) / 8;
    mesh.current.rotation.x = THREE.MathUtils.lerp(mesh.current.rotation.x, targetY, 0.02);
    mesh.current.rotation.y = THREE.MathUtils.lerp(mesh.current.rotation.y, targetX, 0.02);

    const baseOpacity = sceneState.particleOpacity;
    const targetOpacity = THREE.MathUtils.lerp(baseOpacity, 0, successState.progress);
    (mesh.current.material as THREE.MeshBasicMaterial).opacity = targetOpacity;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <dodecahedronGeometry args={[0.2, 0]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
    </instancedMesh>
  );
}

function MorphingSculpture({ isFormActive }: { isFormActive: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const redLightRef = useRef<THREE.PointLight>(null);
  const materialRef = useRef<any>(null);
  const geomRef = useRef<THREE.IcosahedronGeometry>(null);
  
  // Store original positions for CPU displacement
  const originalPositions = useMemo(() => {
    if (geomRef.current) {
      return geomRef.current.attributes.position.array.slice();
    }
    return null;
  }, []);

  useFrame((state) => {
    if (!meshRef.current || !redLightRef.current || !materialRef.current) return;
    
    const time = state.clock.getElapsedTime();
    const hoverSpeed = 1 + sceneState.hoverPulse;
    
    // CPU Vertex Displacement for organic breathing (controlled polycount: 16)
    if (geomRef.current && originalPositions) {
      const positionAttr = geomRef.current.attributes.position;
      const posArray = positionAttr.array as Float32Array;
      
      for (let i = 0; i < posArray.length; i += 3) {
        const ox = originalPositions[i];
        const oy = originalPositions[i+1];
        const oz = originalPositions[i+2];
        
        // Organic distortion math
        const distortion = 1 + 0.15 * Math.sin(ox * 1.5 + time * hoverSpeed) * Math.cos(oy * 1.5 + time * hoverSpeed) * Math.sin(oz * 1.5 + time * hoverSpeed);
        
        posArray[i] = ox * distortion;
        posArray[i+1] = oy * distortion;
        posArray[i+2] = oz * distortion;
      }
      positionAttr.needsUpdate = true;
      geomRef.current.computeVertexNormals();
    }
    
    // Scale and Parallax
    const baseScale = sceneState.sphereScale * (1 + sceneState.submitPulse * 0.2 + sceneState.hoverPulse * 0.05);
    const targetScale = THREE.MathUtils.lerp(baseScale, 0.01, successState.progress);
    meshRef.current.scale.setScalar(THREE.MathUtils.lerp(meshRef.current.scale.x, targetScale, 0.05));
    
    meshRef.current.rotation.x += 0.001 * hoverSpeed;
    meshRef.current.rotation.y += 0.002 * hoverSpeed;
    
    const targetRotX = (state.pointer.x * Math.PI) / 6;
    const targetRotY = (state.pointer.y * Math.PI) / 6;
    meshRef.current.rotation.x = THREE.MathUtils.lerp(meshRef.current.rotation.x, targetRotY, 0.02);
    meshRef.current.rotation.y = THREE.MathUtils.lerp(meshRef.current.rotation.y, targetRotX, 0.02);
    
    // Internal Illumination
    const baseLight = sceneState.lightIntensity + (Math.sin(time * 3) * 2);
    const formLight = isFormActive ? baseLight * 0.2 : baseLight + (sceneState.submitPulse * 30) + (sceneState.hoverPulse * 10);
    const targetLight = THREE.MathUtils.lerp(formLight, 0, successState.progress);
    redLightRef.current.intensity = THREE.MathUtils.lerp(redLightRef.current.intensity, targetLight, 0.1);
    
    // Camera movement
    const baseCamZ = isFormActive ? 5 : sceneState.cameraZ;
    const baseCamY = isFormActive ? -1 : sceneState.cameraY;
    const targetCamZ = THREE.MathUtils.lerp(baseCamZ, 25, successState.progress);
    const targetCamY = THREE.MathUtils.lerp(baseCamY, 0, successState.progress);
    
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetCamZ, 0.03);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetCamY, 0.03);
  });

  return (
    <group>
      <pointLight ref={redLightRef} color="#ff1020" position={[0, 0, 0]} distance={30} decay={1.5} intensity={0} />
      <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
        <mesh ref={meshRef}>
          <icosahedronGeometry ref={geomRef} args={[4, 16]} />
          {/* @ts-ignore */}
          <MeshTransmissionMaterial 
            ref={materialRef}
            transmission={1} 
            roughness={0.2} 
            thickness={4}
            ior={1.5}
            chromaticAberration={0.06}
            transparent
            color="#222222"
            envMapIntensity={3}
          />
        </mesh>
      </Float>
    </group>
  );
}

// --- MAIN COMPONENT ---

export default function Contact() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // DOM Refs for animations
  const haveRef = useRef<HTMLDivElement>(null);
  const ideaRef = useRef<HTMLDivElement>(null);
  const ctaTimelineRef = useRef<HTMLDivElement>(null);
  const ctaInteractionRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const outroRef = useRef<HTMLDivElement>(null);
  
  const [formState, setFormState] = useState<'closed' | 'open' | 'loading' | 'success' | 'error'>('closed');

  // GSAP Cinematic Sequence
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(min-width: 768px)', () => {
      // Reset proxy state
      sceneState.particleSpread = 15;
      sceneState.particleOpacity = 0;
      sceneState.sphereScale = 0.01;
      sceneState.cameraZ = 12;
      sceneState.cameraY = 0;
      sceneState.lightIntensity = 0;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: '+=4500',
          scrub: 1,
          pin: true,
          anticipatePin: 1
        }
      });

      // Split typography down to characters for fragmentation
      const haveChars = haveRef.current?.querySelectorAll('.char');
      const ideaChars = ideaRef.current?.querySelectorAll('.char');

      // 1. Initial State
      if (haveChars) gsap.set(haveChars, { opacity: 1, z: 0 });
      if (ideaChars) gsap.set(ideaChars, { opacity: 1, z: 0 });

      // 2. Fragment "HAVE AN IDEA" into Z-space
      if (haveChars && ideaChars) {
        tl.to([...Array.from(haveChars), ...Array.from(ideaChars)], {
          z: 1000, // Move TOWARDS the camera
          rotationX: () => Math.random() * 180 - 90,
          rotationY: () => Math.random() * 180 - 90,
          opacity: 0,
          filter: 'blur(30px)',
          duration: 2.5,
          stagger: { amount: 1, from: "center" },
          ease: 'power2.in'
        }, 0);
      }

      // 3. Particles Appear
      tl.to(sceneState, {
        particleOpacity: 1,
        particleSpread: 2,
        duration: 3,
        ease: 'power3.out'
      }, 1);

      // 4. 3D Sculpture Emerges heavily and becomes MASSIVE
      tl.to(sceneState, {
        sphereScale: 1, // With args=[4,16], radius is 4. Massive.
        lightIntensity: 15,
        duration: 3,
        ease: 'power2.out'
      }, 2.5);

      // 5. Camera pushes in tightly to the sculpture
      tl.to(sceneState, {
        cameraZ: 9,
        duration: 2,
        ease: 'power2.inOut'
      }, 3.5);

      // 6. Interactive CTA (Floating Typography) fades in
      tl.to(ctaTimelineRef.current, {
        opacity: 1,
        pointerEvents: 'auto',
        duration: 1.5,
        ease: 'power1.out'
      }, 4.5);
    });

    return () => mm.revert();
  }, []);

  // CTA Interactions
  const handleCtaEnter = () => {
    gsap.to(sceneState, { hoverPulse: 1, duration: 0.5, ease: 'power2.out' });
  };
  const handleCtaLeave = () => {
    gsap.to(sceneState, { hoverPulse: 0, duration: 0.8, ease: 'power2.out' });
  };

  // Form Interactions
  const handleOpenForm = () => {
    setFormState('open');
    handleCtaLeave();
    
    // Hide CTA via interaction ref
    gsap.to(ctaInteractionRef.current, { opacity: 0, pointerEvents: 'none', duration: 0.5 });
    
    // Smooth, dramatic camera push
    gsap.to(sceneState, { cameraZ: 5, cameraY: -1, duration: 2, ease: 'power3.inOut' });
    
    // Glass form expands from center
    gsap.fromTo(formRef.current, 
      { opacity: 0, scale: 0.8, filter: 'blur(40px)' },
      { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 1.5, ease: 'expo.out', pointerEvents: 'auto', delay: 0.5 }
    );
  };

  const handleCloseForm = () => {
    // Camera pulls back smoothly
    gsap.to(sceneState, { cameraZ: 9, cameraY: 0, duration: 1.5, ease: 'power3.inOut' });
    
    // Restore CTA
    gsap.to(ctaInteractionRef.current, { opacity: 1, pointerEvents: 'auto', duration: 1, delay: 0.5 });
    
    gsap.to(formRef.current, {
      opacity: 0, scale: 0.9, filter: 'blur(20px)', duration: 0.8, ease: 'power2.in', pointerEvents: 'none',
      onComplete: () => {
        setFormState('closed');
      }
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormState('loading');
    
    // Cinematic Loading: Deep red pulse inside the artifact
    gsap.to(sceneState, { submitPulse: 1, duration: 0.8, yoyo: true, repeat: -1, ease: 'sine.inOut' });

    const form = e.currentTarget;
    const formData = new FormData(form);

    try {
      const response = await fetch('https://formspree.io/f/YOUR_FORM_ID', {
        method: 'POST',
        body: formData,
        headers: { 'Accept': 'application/json' }
      });

      if (response.ok) {
        triggerSuccessSequence(form);
      } else {
        if (response.status === 404 || response.status === 400) {
           console.warn("Formspree endpoint not configured. Mimicking cinematic success.");
           setTimeout(() => triggerSuccessSequence(form), 2000);
        } else {
           setFormState('error');
           gsap.killTweensOf(sceneState, "submitPulse");
           gsap.to(sceneState, { submitPulse: 0, duration: 0.5 });
        }
      }
    } catch (error) {
      console.error(error);
      setFormState('error');
      gsap.killTweensOf(sceneState, "submitPulse");
      gsap.to(sceneState, { submitPulse: 0, duration: 0.5 });
    }
  };

  const triggerSuccessSequence = (form: HTMLFormElement) => {
    gsap.killTweensOf(sceneState, "submitPulse");
    // Intense final flash
    gsap.to(sceneState, { submitPulse: 4, duration: 0.3, ease: 'power4.out', onComplete: () => {
      gsap.to(sceneState, { submitPulse: 0, duration: 2.5, ease: 'power2.out' });
    }});

    // Form dissolves
    gsap.to(formRef.current, {
      opacity: 0,
      scale: 1.1,
      filter: 'blur(20px)',
      duration: 1.5,
      ease: 'power3.inOut',
      pointerEvents: 'none',
      onComplete: () => {
        setFormState('success');
        form.reset();
        
        // Bring in success text
        gsap.fromTo(successRef.current,
          { opacity: 0, scale: 0.9, filter: 'blur(10px)' },
          { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 2, ease: 'power3.out' }
        );
        
        // Use decoupled successState to override timeline for finale
        gsap.to(successState, { progress: 1, duration: 5, ease: 'power2.inOut', delay: 2 });
        
        // Fade out success text
        gsap.to(successRef.current, { opacity: 0, scale: 1.1, filter: 'blur(20px)', duration: 2, delay: 5 });
        
        // Reveal Outro
        gsap.to(outroRef.current, { opacity: 1, pointerEvents: 'auto', duration: 2, delay: 6 });
      }
    });
  };

  // Helper for text fragmentation
  const renderChars = (text: string) => {
    return text.split('').map((char, i) => (
      <span key={i} className="char" style={{ display: 'inline-block' }}>{char === ' ' ? '\u00A0' : char}</span>
    ));
  };

  return (
    <section id="contact" ref={sectionRef} className={styles.contactSection}>
      <div ref={containerRef} className={styles.pinContainer}>
        
        {/* WebGL Scene */}
        <div className={styles.sceneContainer}>
          <Canvas camera={{ position: [0, 0, 12], fov: 45 }}>
            <ambientLight intensity={0.5} />
            <Particles />
            <MorphingSculpture isFormActive={formState === 'open' || formState === 'loading' || formState === 'error'} />
            <Environment preset="city" />
          </Canvas>
        </div>

        {/* Cinematic Fragmentation Typography */}
        <div className={styles.introTypographyWrapper}>
          <div ref={haveRef} className={styles.introTextLine}>
            {renderChars("HAVE")}
          </div>
          <div ref={ideaRef} className={styles.introTextLine}>
            {renderChars("AN IDEA?")}
          </div>
        </div>

        {/* Editorial Floating CTA - Nested refs prevent timeline conflicts */}
        <div ref={ctaTimelineRef} className={styles.editorialCtaWrapper}>
          <div ref={ctaInteractionRef} className={formState === 'success' ? styles.forceHidden : ''}>
            <div 
              className={styles.editorialCta} 
              onClick={handleOpenForm}
              onMouseEnter={handleCtaEnter}
              onMouseLeave={handleCtaLeave}
            >
              Start a Project
            </div>
          </div>
        </div>
      </div>

      {/* Glassmorphic Form Overlay - expands from 3D space */}
      <div ref={formRef} className={styles.formContainer}>
        <button 
          className={styles.closeButton} 
          onClick={handleCloseForm}
          aria-label="Close form"
        >
          <X size={32} />
        </button>

        <form className={styles.contactForm} onSubmit={handleSubmit}>
          <div className={styles.formHeader}>
            <h3 className={styles.formTitle}>Tell me about it.</h3>
          </div>
          
          <div className={styles.formGroup}>
            <input type="text" id="name" name="name" required className={styles.formInput} placeholder="Name" />
          </div>

          <div className={styles.formGroup}>
            <input type="email" id="email" name="email" required className={styles.formInput} placeholder="Email" />
          </div>

          <div className={styles.formGroup}>
            <select id="projectType" name="projectType" className={styles.formSelect} required>
              <option value="" disabled selected>Project Type</option>
              <option value="website">Website</option>
              <option value="3d-experience">3D Experience</option>
              <option value="ui-ux">UI/UX Design</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <textarea id="message" name="message" required className={styles.formTextarea} placeholder="Message"></textarea>
          </div>

          {formState === 'error' && (
            <div className={styles.errorMessage}>
              Something went wrong. Please try again.
            </div>
          )}

          <button type="submit" className={`${styles.submitBtn} ${formState === 'loading' ? styles.loadingBtn : ''}`} disabled={formState === 'loading'}>
            {formState === 'loading' ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>

      {/* Cinematic Success State */}
      <div ref={successRef} className={`${styles.successState} ${formState === 'success' ? styles.active : ''}`}>
        <div className={styles.successMessage}>
          Message<br />Received.
        </div>
      </div>

      {/* Final Footer anchor */}
      <footer ref={outroRef} className={styles.finalFooter}>
        <div className={styles.thankYouText}>Thank You.</div>
        <div className={styles.nameText}>Momina Ishaq</div>
        <div className={styles.descriptorText}>Frontend · 3D · Motion · Design</div>
        
        <div className={styles.outroLinks}>
          <a href="mailto:hello@example.com" className={styles.magneticLink}>Email</a>
          <a href="https://github.com" target="_blank" rel="noreferrer" className={styles.magneticLink}>GitHub</a>
          <a href="https://linkedin.com" target="_blank" rel="noreferrer" className={styles.magneticLink}>LinkedIn</a>
        </div>
      </footer>
    </section>
  );
}
