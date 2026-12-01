const overlay = document.getElementById('gallery-overlay');
const galleryImg = document.getElementById('gallery-img');
const closeBtn = document.getElementById('close-gallery');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');

const projectTitle = document.getElementById('project-title');
const projectCap = document.getElementById('project-cap');
const projectLoc = document.getElementById('project-loc');

// Loader
const loader = document.getElementById('image-loader');

let currentImages = [];
let currentIndex = 0;

// 1. Open Gallery
document.querySelectorAll('.work-card').forEach(card => {
    card.addEventListener('click', () => {
        currentImages = [];

        // Pull data from the card
        // currentImages = JSON.parse(card.getAttribute('data-images'));
        imageData = JSON.parse(card.getAttribute('data-images'));

        for (let i = 1; i <= imageData[1]; i++) {
            currentImages.push(`Portfolio/${imageData[0]}/${i}.jpeg`);
        }
        
        projectTitle.innerText = card.getAttribute('data-title');
        projectCap.innerText = card.getAttribute('data-sub');
        projectLoc.innerText = card.getAttribute('data-loc');

        currentIndex = 0;
        
        updateGalleryImage();
        overlay.style.display = 'flex';
    });
});

// 2. Update Image Source
function updateGalleryImage() {
    galleryImg.src = currentImages[currentIndex];
}

// 3. Navigation Logic
nextBtn.addEventListener('click', (e) => {
    e.stopPropagation(); // Prevents clicking through to the overlay
    currentIndex = (currentIndex + 1) % currentImages.length;
    updateGalleryImage();
});

prevBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    currentIndex = (currentIndex - 1 + currentImages.length) % currentImages.length;
    updateGalleryImage();
});

// 4. Close Gallery
closeBtn.addEventListener('click', () => {
    overlay.style.display = 'none';
    loader.style.display = 'none';
});

// Close when clicking outside the image
overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
        overlay.style.display = 'none';
        loader.style.display = 'none';
    }
});

// LOADING MECHANISM 

function updateGalleryImage() {
    // Reset zoom state whenever a new image is loaded
    resetZoom();

    // 1. Hide the old image and show the loader
    galleryImg.classList.remove('loaded');
    loader.style.display = 'block';
    
    // 2. Change the source (this starts the GitHub download)
    galleryImg.src = currentImages[currentIndex];
}

// Function to preload the next image while the user is viewing the current one
function preloadNext() {
    const nextIndex = (currentIndex + 1) % currentImages.length;
    const imgPreload = new Image();
    imgPreload.src = currentImages[nextIndex]; // Browser starts downloading this quietly
}

// 3. This triggers ONLY when the download is 100% complete
galleryImg.onload = function() {
    loader.style.display = 'none';      // Hide spinner
    galleryImg.classList.add('loaded'); // Fade in image
    preloadNext();
};

// 3x ZOOM MECHANISM
let zoomLevel = 1;
const ZOOM_STEP = 1;
const MAX_ZOOM = 3;

function applyZoom() {
    galleryImg.style.setProperty('--zoom', zoomLevel);
    galleryImg.classList.toggle('is-zoomed', zoomLevel > 1);

    if (zoomLevel === 1) {
        galleryImg.style.transformOrigin = 'center center';
    }
}

function resetZoom() {
    zoomLevel = 1;
    applyZoom();
}

// Click to step up (1x -> 2x -> 3x -> 1x)
galleryImg.addEventListener('click', (e) => {
    e.stopPropagation();
    zoomLevel = zoomLevel >= MAX_ZOOM ? 1 : zoomLevel + ZOOM_STEP;
    applyZoom();
});

// Optional: scroll wheel to zoom in/out smoothly
galleryImg.addEventListener('wheel', (e) => {
    e.preventDefault();
    e.stopPropagation();

    const delta = e.deltaY < 0 ? 0.5 : -0.5;
    zoomLevel = Math.min(MAX_ZOOM, Math.max(1, Number((zoomLevel + delta).toFixed(2))));
    applyZoom();
}, { passive: false });

// Pan around while zoomed in
galleryImg.addEventListener('mousemove', (e) => {
    if (zoomLevel <= 1) return;

    const rect = galleryImg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    galleryImg.style.transformOrigin = `${x}% ${y}%`;
});

// GLOBAL PRELOADING MECHANISM

window.addEventListener('load', () => {
    const preloader = document.getElementById('global-preloader');

    // Add a tiny delay so the user actually sees the transition (optional)
    setTimeout(() => {
        preloader.classList.add('fade-out');
    }, 500); 
});
