const TOTAL_FRAMES = 300;
const FOLDER_PATH = './ezgif-33c97363ccccccbc-jpg';

const canvas = document.getElementById('sequence-canvas');
const ctx = canvas.getContext('2d');
const loader = document.getElementById('loader');
const loaderText = document.getElementById('loader-text');

const images = [];
let loadedCount = 0;

let currentFrame = 0;
let targetFrame = 0;
let isLoaded = false;

// Format frame number to 3-digit padded string (001, 002, ..., 300)
function getFrameUrl(index) {
  const frameNum = String(index + 1).padStart(3, '0');
  return `${FOLDER_PATH}/ezgif-frame-${frameNum}.jpg`;
}

// Preload all 300 image frames
function preloadImages() {
  for (let i = 0; i < TOTAL_FRAMES; i++) {
    const img = new Image();
    img.src = getFrameUrl(i);
    
    img.onload = () => {
      loadedCount++;
      const progress = Math.floor((loadedCount / TOTAL_FRAMES) * 100);
      if (loaderText) {
        loaderText.textContent = `${progress}%`;
      }

      if (loadedCount === TOTAL_FRAMES) {
        onAllLoaded();
      }
    };

    img.onerror = () => {
      // In case of load glitch, continue counting to prevent loader stuck
      loadedCount++;
      if (loadedCount === TOTAL_FRAMES) {
        onAllLoaded();
      }
    };

    images.push(img);
  }
}

function onAllLoaded() {
  isLoaded = true;
  if (loader) {
    loader.classList.add('hidden');
  }
  resizeCanvas();
  renderFrame(0);
}

// Adjust canvas dimensions for HiDPI displays
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = window.innerWidth;
  const height = window.innerHeight;

  canvas.width = width * dpr;
  canvas.height = height * dpr;
  
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Render current frame after resize
  renderFrame(Math.round(currentFrame));
}

// Draw image onto canvas with cover aspect-ratio scaling
function renderFrame(index) {
  const frameIndex = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.round(index)));
  const img = images[frameIndex];
  
  if (!img || !img.complete || img.naturalWidth === 0) return;

  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;
  const imgWidth = img.naturalWidth;
  const imgHeight = img.naturalHeight;

  ctx.clearRect(0, 0, canvasWidth, canvasHeight);

  // Calculate cover scaling
  const imgRatio = imgWidth / imgHeight;
  const canvasRatio = canvasWidth / canvasHeight;

  let drawWidth, drawHeight, offsetX, offsetY;

  if (canvasRatio > imgRatio) {
    drawWidth = canvasWidth;
    drawHeight = canvasWidth / imgRatio;
    offsetX = 0;
    offsetY = (canvasHeight - drawHeight) / 2;
  } else {
    drawWidth = canvasHeight * imgRatio;
    drawHeight = canvasHeight;
    offsetX = (canvasWidth - drawWidth) / 2;
    offsetY = 0;
  }

  ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
}

// Calculate target frame index based on scroll percentage
function updateScrollTarget() {
  const scrollTop = window.scrollY || window.pageYOffset || document.documentElement.scrollTop;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  
  if (maxScroll <= 0) return;

  const scrollFraction = Math.max(0, Math.min(1, scrollTop / maxScroll));
  targetFrame = scrollFraction * (TOTAL_FRAMES - 1);
}

// Smooth Animation Loop using Linear Interpolation (Lerp)
function animationLoop() {
  if (isLoaded) {
    // Lerp factor 0.08 produces silky smooth inertia while maintaining responsiveness
    const delta = targetFrame - currentFrame;
    if (Math.abs(delta) > 0.001) {
      currentFrame += delta * 0.08;
      renderFrame(currentFrame);
    } else if (currentFrame !== targetFrame) {
      currentFrame = targetFrame;
      renderFrame(currentFrame);
    }
  }

  requestAnimationFrame(animationLoop);
}

// Event Listeners
window.addEventListener('scroll', updateScrollTarget, { passive: true });
window.addEventListener('resize', resizeCanvas);

// Initialize
preloadImages();
requestAnimationFrame(animationLoop);
