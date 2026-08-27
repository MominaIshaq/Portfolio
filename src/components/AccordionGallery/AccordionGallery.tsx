import { useState } from 'react';
import { Play, ExternalLink } from 'lucide-react';
import styles from './AccordionGallery.module.css';

interface AccordionItem {
  id: string;
  title: string;
  year: string;
  description: string;
  genre: string;
  color: string;
  imageUrl?: string;
  githubUrl?: string;
}

// Placeholder items mimicking web development projects
const ITEMS: AccordionItem[] = [
  {
    id: 'project1',
    title: 'E-Commerce Platform',
    year: '2023',
    description: 'A full-stack e-commerce solution with dynamic cart management, payment integration, and a sleek user interface.',
    genre: 'Full Stack',
    color: '#3d342b', 
    imageUrl: '/work.png',
  },
  {
    id: 'project2',
    title: 'Social Dashboard',
    year: '2023',
    description: 'A responsive social media analytics dashboard that visualizes user engagement and metrics in real-time.',
    genre: 'Frontend',
    color: '#8b0000',
    imageUrl: '/work2.png',
  },
  {
    id: 'project3',
    title: 'Task Manager',
    year: '2022',
    description: 'A productivity app featuring drag-and-drop boards, team collaboration, and automated notifications.',
    genre: 'Web App',
    color: '#b8860b',
    imageUrl: '/work3.png',
  },
  {
    id: 'project4',
    title: 'Real Estate Hub',
    year: '2024',
    description: 'A modern property listing platform with map integration, advanced filtering, and virtual tour capabilities.',
    genre: 'UI/UX',
    color: '#2a3b4c',
    imageUrl: '/work4.png',
  },
  {
    id: 'project5',
    title: 'Fitness Tracker',
    year: '2022',
    description: 'A progressive web app that helps users log workouts, track nutrition, and visualize their fitness journey.',
    genre: 'PWA',
    color: '#1a2421',
    imageUrl: '/work5.png',
  },
  {
    id: 'project6',
    title: 'Crypto Wallet',
    year: '2024',
    description: 'A secure and intuitive cryptocurrency wallet interface with real-time market data charts and portfolio tracking.',
    genre: 'Web3',
    color: '#4a0e17',
    imageUrl: '/work6.png',
  }
];

export default function AccordionGallery() {
  // Set the 4th item (Interstellar) as active by default to match the reference
  const [activeIndex, setActiveIndex] = useState(3);

  return (
    <section id="work" className={styles.gallerySection}>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Featured Projects</h2>
        <p className={styles.sectionSubtitle}>
          A showcase of my recent web development work. Click to expand and view details.
        </p>
      </div>

      <div className={styles.accordionContainer}>
        {ITEMS.map((item, index) => {
          const isActive = activeIndex === index;

          return (
            <div 
              key={item.id}
              className={`${styles.card} ${isActive ? styles.active : ''}`}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => setActiveIndex(index)}
              // Use inline background color as a placeholder for actual images
              style={{ backgroundColor: item.color }}
            >
              {/* Background Image Placeholder */}
              {item.imageUrl ? (
                <img 
                  src={item.imageUrl} 
                  alt={item.title} 
                  className={styles.bgImage} 
                />
              ) : (
                <div 
                  className={styles.bgImage} 
                  style={{ backgroundColor: item.color }} 
                />
              )}
              
              <div className={styles.overlay} />

              {/* Vertical Title for Inactive State */}
              <div className={styles.verticalTitle}>
                {item.title}
              </div>

              {/* Expanded Content for Active State */}
              <div className={styles.expandedContent}>
                <span className={styles.yearBadge}>{item.year}</span>
                <h3 className={styles.heroTitle}>{item.title}</h3>
                <p className={styles.heroDescription}>{item.description}</p>
                
                <div className={styles.actionRow}>
                  <button className={styles.watchBtn}>
                    Watch
                    <div className={styles.circleIcon}>
                      <Play size={20} fill="currentColor" />
                    </div>
                  </button>
                  
                  <a href={item.githubUrl || '#'} target="_blank" rel="noopener noreferrer" className={styles.listBtn}>
                    View on GitHub
                    <div className={styles.circleIcon}>
                      <ExternalLink size={18} />
                    </div>
                  </a>
                </div>
              </div>

            </div>
          );
        })}
      </div>
    </section>
  );
}
