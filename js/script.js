// Global state for pagination
let currentQuery = '';
let nextPageToken = '';

// Read YouTube Data API v3 Key from .env file via Vite
let YOUTUBE_API_KEY = "AIzaSyB6_EmTiOVAWfYzfCTA1v0k4KoDZ6x8gvA"; // Fallback to actual key if not running through Vite
try {
    YOUTUBE_API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY || "AIzaSyB6_EmTiOVAWfYzfCTA1v0k4KoDZ6x8gvA";
} catch (error) {
    // Silently fallback to the hardcoded key
}

document.addEventListener('DOMContentLoaded', () => {
    createParticles();

    const searchBtn = document.getElementById('searchBtn');
    const searchInput = document.getElementById('searchInput');

    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });

    // Mobile Menu Toggle
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');
    
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('active');
            navLinks.classList.toggle('active');
        });

        // Close menu when clicking a link
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.classList.remove('active');
                navLinks.classList.remove('active');
            });
        });
    }

    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', loadMoreVideos);
    }
});

function createParticles() {
    const container = document.getElementById('particles');
    const particleCount = 50;

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');
        
        // Randomize properties
        const size = Math.random() * 5 + 2;
        const left = Math.random() * 100;
        const delay = Math.random() * 10;
        const duration = Math.random() * 10 + 10;

        // Choose random color
        const colors = ['#00f3ff', '#bc13fe', '#00ff66', '#ffffff'];
        const color = colors[Math.floor(Math.random() * colors.length)];

        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.left = `${left}vw`;
        particle.style.animationDelay = `${delay}s`;
        particle.style.animationDuration = `${duration}s`;
        particle.style.background = color;
        particle.style.boxShadow = `0 0 ${size * 2}px ${color}`;

        container.appendChild(particle);
    }
}

async function handleSearch() {
    const searchInput = document.getElementById('searchInput');
    const query = searchInput.value.trim();

    if (!query) return;

    // Add user message to chat
    addChatMessage(query, 'user');
    searchInput.value = '';

    // Scroll chat to bottom
    const chatHistory = document.getElementById('chatHistory');
    chatHistory.scrollTop = chatHistory.scrollHeight;

    // Add AI processing message
    addChatMessage(`Searching the universe for "${query}"...`, 'ai');
    chatHistory.scrollTop = chatHistory.scrollHeight;

    // Show loading spinner in results area
    const loading = document.getElementById('loading');
    const videoResults = document.getElementById('videoResults');
    loading.classList.remove('hidden');
    videoResults.innerHTML = '';

    // Fetch videos
    try {
        currentQuery = query;
        const data = await fetchYouTubeVideos(query);
        const videos = data.items;
        nextPageToken = data.nextPageToken;
        
        if (videos && videos.length > 0) {
            displayVideos(videos);
            addChatMessage(`I found some amazing videos for "${query}"! Check them out below.`, 'ai');
            
            const loadMoreContainer = document.getElementById('loadMoreContainer');
            if (nextPageToken) loadMoreContainer.classList.remove('hidden');
            else loadMoreContainer.classList.add('hidden');
        } else {
            const loadMoreContainer = document.getElementById('loadMoreContainer');
            if (loadMoreContainer) loadMoreContainer.classList.add('hidden');
            
            addChatMessage(`I couldn't find any videos for "${query}". Try another cartoon universe!`, 'ai');
            videoResults.innerHTML = '<p style="text-align:center; width:100%; color:var(--text-muted);">No videos found.</p>';
        }
    } catch (error) {
        console.error('Error fetching videos:', error);
        addChatMessage("Oops! There was an error connecting to the YouTube universe. Please check your API Key or try again later.", 'ai');
        videoResults.innerHTML = '<p style="text-align:center; width:100%; color:var(--text-muted);">Failed to load videos.</p>';
    } finally {
        loading.classList.add('hidden');
        chatHistory.scrollTop = chatHistory.scrollHeight;
        
        // Smooth scroll to results
        document.getElementById('ai-search').scrollIntoView({ behavior: 'smooth' });
    }
}

function addChatMessage(text, sender) {
    const chatHistory = document.getElementById('chatHistory');
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender}-message`;
    
    const avatarStr = sender === 'ai' ? 'AI' : 'U';
    
    msgDiv.innerHTML = `
        <div class="avatar">${avatarStr}</div>
        <div class="text">${text}</div>
    `;
    
    chatHistory.appendChild(msgDiv);
}

async function loadMoreVideos() {
    if (!nextPageToken || !currentQuery) return;
    
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    const originalText = loadMoreBtn.innerText;
    loadMoreBtn.innerText = 'Loading...';
    loadMoreBtn.disabled = true;

    try {
        const data = await fetchYouTubeVideos(currentQuery, nextPageToken);
        const videos = data.items;
        nextPageToken = data.nextPageToken;

        if (videos && videos.length > 0) {
            displayVideos(videos, true);
        }
        
        const loadMoreContainer = document.getElementById('loadMoreContainer');
        if (!nextPageToken) {
            loadMoreContainer.classList.add('hidden');
        }
    } catch (error) {
        console.error('Error fetching more videos:', error);
    } finally {
        loadMoreBtn.innerText = originalText;
        loadMoreBtn.disabled = false;
    }
}

async function fetchYouTubeVideos(query, pageToken = '') {
    if (!YOUTUBE_API_KEY || YOUTUBE_API_KEY === "YOUR_YOUTUBE_API_KEY_HERE") {
        // Return dummy data if no API key is provided
        console.warn("No YouTube API Key provided. Returning dummy data.");
        return new Promise(resolve => {
            setTimeout(() => {
                resolve({
                    items: [
                        { id: { videoId: "dQw4w9WgXcQ" }, snippet: { title: `Top 10 Moments in ${query}` } },
                        { id: { videoId: "jNQXAC9IVRw" }, snippet: { title: `${query} Evolution (2000-2026)` } },
                        { id: { videoId: "tPEE9ZwTmy0" }, snippet: { title: `Epic Battles in ${query} Universe` } }
                    ],
                    nextPageToken: '' // No next page for dummy data
                });
            }, 1500);
        });
    }

    const maxResults = 6;
    let url = `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=${maxResults}&q=${encodeURIComponent(query + ' cartoon animation')}&type=video&key=${YOUTUBE_API_KEY}`;
    if (pageToken) {
        url += `&pageToken=${pageToken}`;
    }
    
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`YouTube API error: ${response.status}`);
    }
    
    const data = await response.json();
    return { items: data.items, nextPageToken: data.nextPageToken || '' };
}

function displayVideos(videos, append = false) {
    const videoResults = document.getElementById('videoResults');
    if (!append) {
        videoResults.innerHTML = '';
    }

    videos.forEach(video => {
        const videoId = video.id.videoId;
        const title = video.snippet.title;

        // Skip if videoId is undefined (sometimes channel results are returned without a videoId)
        if(!videoId) return;

        const card = document.createElement('div');
        card.className = 'video-card';

        card.innerHTML = `
            <div class="video-wrapper">
                <iframe src="https://www.youtube.com/embed/${videoId}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
            </div>
            <div class="video-info">
                <div class="video-title" title="${title}">${title}</div>
            </div>
        `;

        videoResults.appendChild(card);
    });
}
