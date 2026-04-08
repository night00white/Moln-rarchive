// --- JAVASCRIPT APP LOGIC ---
(function () {

/* * IMPORTANT: REPLACE THIS URL 
 * To display your actual artwork, upload your image to a public service (like Imgur, GitHub Gist, or a personal server) 
 * and replace the URL below with the direct link to your image. 
 * The placeholder currently simulates the black-and-white grid style.
*/
const GEOMETRIC_ART_URL = 'https://placehold.co/600x600/000000/FFFFFF?text=SYSTEMATIC+GRID+PLACEHOLDER';

// --- 1. DATA (Moner Archive Content) ---
const legacyArchiveData = [
    { 
        id: 101, 
        title: "Grid Study: Nested Recursion", 
        artist: "Moner", 
        date: 2018, 
        medium: "Plotter Ink", 
        algorithm: "Recursive Subdivision", 
        tracingType: "Depth Tree Map", 
        dimensions: "50x50 cm",
        description: "This piece is a key component of the Grid Study series, directly exploring recursive structures. It consists of a 10x10 grid where each cell is either empty or contains a progressively nested square structure. The tracing maps the depth of recursion in each quadrant, highlighting the system's simple starting condition and complex emergent outcome." 
    },
    { 
        id: 102, 
        title: "Code Trace: Recursive Grid Generator", 
        artist: "Moner", 
        date: 2021, 
        medium: "Source Code (JS)", 
        algorithm: "Delaunay Triangulation", 
        tracingType: "Module Dependency Map", 
        dimensions: "Digital",
        description: "A pure documentation artifact. This tracing isn't visual; it maps the dependencies within the source code modules used to generate the Recursive Grid series, useful for identifying performance bottlenecks or logical flaws in the generation process."
    },
    { 
        id: 103, 
        title: "Series 003: Dense Line Field", 
        artist: "Moner", 
        date: 2022, 
        medium: "High-Res Print", 
        algorithm: "Particle Systems", 
        tracingType: "Execution Path Trace", 
        dimensions: "70x100 cm",
        description: "Referencing the darker, dense line-filled artworks, this piece generates a field where line segments are placed based on a localized density map derived from a pseudo-random seed. The tracing illustrates the path and lifespan of the virtual particles before they are rendered, providing insight into the system's dynamic, non-deterministic nature, and showing how the 'texture' is built up."
    },
    { 
        id: 104, 
        title: "Digital Texture Map Documentation", 
        artist: "Moner", 
        date: 2023, 
        medium: "PDF Report", 
        algorithm: "Diffusion-Limited Aggregation", 
        tracingType: "Growth Simulation Log", 
        dimensions: "Digital",
        description: "A technical report detailing the parameters and outcomes of a DLA-based growth simulation used to create a series of organic textures. The tracing log provides frame-by-frame data on accretion points and structural density over time."
    },
    { 
        id: 105, 
        title: "Early Algorithmic Sketches", 
        artist: "Moner", 
        date: 2017, 
        medium: "Notebook Scans", 
        algorithm: "L-Systems", 
        tracingType: "Generational Tree Structure", 
        dimensions: "Paper",
        description: "Scans of Moner's hand-drawn notes and initial pseudo-code for L-System fractals. The tracing feature visualizes the ruleset and its progressive application, showing how simple rules generate complex, self-similar forms."
    },
    { 
        id: 109, 
        title: "Initial Code Repository Clone", 
        artist: "Moner", 
        date: 2019, 
        medium: "Source Code (Python)", 
        algorithm: "Neural Style Transfer", 
        tracingType: "Data Training Set Visual", 
        dimensions: "Digital",
        description: "A snapshot of the original codebase and associated training data for an early Neural Style Transfer experiment. The tracing visualizes the input/output pairs and highlights which elements of the source image were prioritized by the neural network."
    },
    { 
        id: 203, 
        title: "p5.js Sketch: pjzrDrzNB (YLW)", 
        artist: "YLW", 
        date: 2025, 
        medium: "p5.js Interactive Sketch", 
        algorithm: "Custom p5.js", 
        tracingType: "Live Sketch (iframe)", 
        dimensions: "Web", 
        description: "Embedded interactive p5.js sketch from YLW. Click to view and interact with the generative artwork.",
        externalUrl: "https://editor.p5js.org/YLW/sketches/pjzrDrzNB",
        imageUrl: null
    },
];

// --- 2. DOM Elements ---
const archiveScreen = document.getElementById('archive-screen');
const tracingScreen = document.getElementById('tracing-screen');
const collectionList = document.getElementById('collection-list');
const searchInput = document.getElementById('search-input');
const tracingDetails = document.getElementById('tracing-details');
const backButton = document.getElementById('back-to-archive');

// --- 3. RENDERING FUNCTIONS ---

/**
 * Creates and appends an artwork tile element to the DOM.
 */
function createTileElement(item) {
    const tile = document.createElement('div');
    tile.className = 'artwork-tile';
    tile.innerHTML = `
        <p class="text-lg font-semibold">${item.title}</p>
        <p class="text-sm text-gray-400 mt-1">${item.medium} (${item.date})</p>
        <p class="text-xs text-blue-300 mt-1">Algorithm: ${item.algorithm}</p>
    `;
    
    tile.addEventListener('click', () => {
        handleArtworkSelection(item);
    });
    
    collectionList.appendChild(tile);
}

/**
 * Renders the full list of items to the screen.
 */
function renderCollection(dataToRender) {
    collectionList.innerHTML = '';
    if (dataToRender.length === 0) {
        collectionList.innerHTML = '<p class="text-gray-400 col-span-full text-center mt-8">No archive items found matching your search.</p>';
    } else {
        dataToRender.forEach(createTileElement);
    }
}


// --- 4. INTERACTION LOGIC (State Change) ---

/**
 * Handles the search input and filters the archive data.
 */
function handleSearch() {
    const query = searchInput.value.toLowerCase().trim();
    
    const filteredData = legacyArchiveData.filter(item => {
        return item.title.toLowerCase().includes(query) ||
               item.medium.toLowerCase().includes(query) ||
               String(item.date).includes(query) ||
               item.algorithm.toLowerCase().includes(query) ||
               item.description.toLowerCase().includes(query); // Search includes description now
    });
    
    renderCollection(filteredData);
}

/**
 * Loads the Tracing View UI with selected artwork data.
 */
function handleArtworkSelection(artwork) {
    
    // 1. Prepare Tracing View Content
    tracingDetails.innerHTML = `
        <h2 class="text-4xl font-extrabold text-gray-900 mb-2">${artwork.title}</h2>
        <p class="text-lg text-gray-500 mb-6">By ${artwork.artist}, ${artwork.date} — ${artwork.dimensions}</p>
        
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div class="lg:col-span-2">
                <h3 class="text-2xl font-semibold mb-4 border-b pb-2 text-gray-800">Visual Artifact and Tracing Overlay</h3>
                <div class="tracing-image-container mb-4">
                    <!-- Image source that you need to change to see your actual artwork -->
                    <img src="${GEOMETRIC_ART_URL}" alt="Conceptual Image of ${artwork.title}" onerror="this.src='https://placehold.co/600x600/6b7280/FFFFFF?text=GRID-BASED+ARTWORK:+UPLOAD+REQUIRED'" class="rounded-lg shadow-lg">
                </div>
                <h4 class="text-xl font-bold mb-2 text-gray-800">Background Story</h4>
                <p class="text-gray-700 leading-relaxed">${artwork.description}</p>
            </div>

            <div class="lg:col-span-1">
                <h3 class="text-2xl font-semibold mb-4 text-blue-600 border-b pb-2">Computational Analysis</h3>
                <div class="space-y-4 text-gray-700 p-4 bg-blue-50 rounded-lg">
                    <p><strong>Algorithm:</strong> <span class="font-mono bg-gray-200 p-1 rounded text-sm">${artwork.algorithm}</span></p>
                    <p><strong>Medium:</strong> ${artwork.medium}</p>
                    <p><strong>Tracing Type:</strong> <span class="font-bold text-indigo-700">${artwork.tracingType}</span></p>
                    <a href="#" class="block mt-4 bg-indigo-500 hover:bg-indigo-600 text-white text-center font-bold py-2 px-4 rounded-lg transition-colors">
                        Download Source Code Files
                    </a>
                </div>
                <div class="mt-8">
                    <h4 class="text-xl font-semibold mb-2 text-gray-800">Tracing Controls</h4>
                    <div class="bg-gray-100 p-4 rounded-lg space-y-2 text-sm">
                        <label class="block"><input type="checkbox" checked> Show Base Artwork</label>
                        <label class="block"><input type="checkbox"> Overlay: ${artwork.tracingType}</label>
                        <label class="block"><input type="checkbox"> Highlight Unused Code Blocks</label>
                        <label class="block"><input type="checkbox"> Animate Generation Path</label>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // 2. Switch Screens
    archiveScreen.style.display = 'none';
    tracingScreen.style.display = 'block';
    document.body.style.backgroundColor = '#f3f4f6';
    console.log("Switched to Tracing View.");
}

/**
 * Switches back to the Archive Home Screen.
 */
function handleBackToArchive() {
    tracingScreen.style.display = 'none';
    archiveScreen.style.display = 'flex';
    document.body.style.backgroundColor = '#f3f4f6';
    console.log("Switched back to Archive Home Screen.");
}


// --- 5. INITIALIZATION ---

function init() {
    if (!collectionList) return;
    renderCollection(legacyArchiveData);
    if (searchInput) {
        searchInput.addEventListener('input', handleSearch);
    }
    if (backButton) {
        backButton.addEventListener('click', handleBackToArchive);
    }
    console.log("Moner Computational Archive initialized.");
}

document.addEventListener('DOMContentLoaded', init);

// --- 6. ARCHIVE PIPELINE (JSON Loading) ---

window.ArchivePipeline = {
    async loadArtworks() {
        const response = await fetch('./artworks.json');
        if (!response.ok) throw new Error('Failed to load artworks.json');
        return response.json();
    },

    getCurrentWork(artworks) {
        const params = new URLSearchParams(window.location.search);
        const workId = params.get('work');
        if (!workId) return null;
        return artworks.find(a => a.id === workId) || null;
    },

    createSessionRecord({ workId, name, email, notes, workTitle, workImage, workImages, inputId }) {
        const imageList = Array.isArray(workImages) && workImages.length
            ? workImages
            : (workImage ? [workImage] : []);
        return {
            sessionId: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
            workId,
            workTitle,
            workImage,
            workImages: imageList,
            inputId,
            visitorName: name,
            visitorEmail: email,
            notes,
            timestamp: new Date().toISOString()
        };
    },

    saveRecordToLocalStorage(record) {
        const key = `archive_session_${record.sessionId}`;
        localStorage.setItem(key, JSON.stringify(record));
    },

    downloadRecordAsJSON(record, filename) {
        const blob = new Blob([JSON.stringify(record, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    }
};

})();
