// Global state for pagination
let currentQuery = '';
let nextPageToken = '';

// Read YouTube Data API v3 Key from .env file via Vite
let YOUTUBE_API_KEY = "";
try {
    YOUTUBE_API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY || "";
} catch (error) {
    console.warn("Environment variables not loaded.");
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

    // Add listeners to suggestion buttons
    const suggestionBtns = document.querySelectorAll('.suggestion-btn');
    suggestionBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const searchInput = document.getElementById('searchInput');
            searchInput.value = btn.textContent;
            handleSearch();
        });
    });

    const loadMoreBtn = document.getElementById('loadMoreBtn');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', loadMoreVideos);
    }

    // Modal close event
    const closeModal = document.getElementById('closeModal');
    const videoModal = document.getElementById('videoModal');
    const modalIframe = document.getElementById('modalIframe');
    if (closeModal && videoModal) {
        closeModal.addEventListener('click', () => {
            videoModal.classList.add('hidden');
            modalIframe.src = ''; // stop video
        });
        videoModal.addEventListener('click', (e) => {
            if(e.target === videoModal) {
                videoModal.classList.add('hidden');
                modalIframe.src = '';
            }
        });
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

    const lowerQuery = query.toLowerCase();
    const isVideoRequest = lowerQuery.includes('video') || lowerQuery.includes('watch') || lowerQuery.includes('show');

    if (isVideoRequest) {
        // Extract subject roughly
        let subject = query.replace(/(show|me|some|videos|video|watch|about|for)/gi, '').trim();
        if (!subject) subject = query; // fallback if it becomes empty

        await typeMessage(`Searching the universe for videos about "${subject}"...`, 'ai');

        // Show loading spinner in results area
        const loading = document.getElementById('loading');
        const videoResults = document.getElementById('videoResults');
        if (loading) loading.classList.remove('hidden');
        if (videoResults) videoResults.innerHTML = '';

        try {
            currentQuery = subject;
            const data = await fetchYouTubeVideos(subject);
            const videos = data.items;
            nextPageToken = data.nextPageToken;
            
            if (videos && videos.length > 0) {
                displayVideos(videos);
                await typeMessage(`I found some amazing videos for "${subject}"! Check them out below.`, 'ai');
                
                const loadMoreContainer = document.getElementById('loadMoreContainer');
                if (nextPageToken && loadMoreContainer) loadMoreContainer.classList.remove('hidden');
                else if (loadMoreContainer) loadMoreContainer.classList.add('hidden');
            } else {
                const loadMoreContainer = document.getElementById('loadMoreContainer');
                if (loadMoreContainer) loadMoreContainer.classList.add('hidden');
                
                await typeMessage(`I couldn't find any videos for "${subject}". Try another cartoon universe!`, 'ai');
                if (videoResults) videoResults.innerHTML = '<p style="text-align:center; width:100%; color:var(--text-muted);">No videos found.</p>';
            }
        } catch (error) {
            console.error('Error fetching videos:', error);
            await typeMessage("Oops! There was an error connecting to the YouTube universe. Please check your API Key or try again later.", 'ai');
            if (videoResults) videoResults.innerHTML = '<p style="text-align:center; width:100%; color:var(--text-muted);">Failed to load videos.</p>';
        } finally {
            if (loading) loading.classList.add('hidden');
            chatHistory.scrollTop = chatHistory.scrollHeight;
            // Smooth scroll to results
            document.getElementById('ai-search').scrollIntoView({ behavior: 'smooth' });
        }
    } else {
        // Conversational Mode
        let reply = "That's cool! I'm here to help you explore the CartoonVerse. If you want to watch something specific, just include the word 'video' in your message (for example: 'show me pokemon videos').";
        
        if (lowerQuery.includes('hi') || lowerQuery.includes('hello') || lowerQuery.includes('hey')) {
            reply = "Hello there! How can I help you today in the CartoonVerse? Try asking me for some cartoon videos!";
        } else if (lowerQuery.includes('how are you')) {
            reply = "I'm doing great, thanks for asking! I'm ready to find some awesome cartoon videos for you. What are you in the mood for?";
        } else if (lowerQuery.includes('who are you')) {
            reply = "I am CartoonVerse AI! I'm your intelligent assistant designed to help you discover the best anime and cartoon content on the web.";
        } else if (lowerQuery.includes('ben 10')) {
            reply = "Ben 10 is awesome! He has the Omnitrix which lets him transform into 10 different aliens. Want me to find some videos of him? Just ask for 'Ben 10 video'!";
        } else if (lowerQuery.includes('naruto')) {
            reply = "Believe it! Naruto is a legendary ninja. If you want to see some epic battles, just type 'Naruto fight videos'.";
        }
        
        await typeMessage(reply, "ai");
    }
}

async function typeMessage(text, sender) {
    const chatHistory = document.getElementById('chatHistory');
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender}-message`;
    
    const avatarStr = sender === 'ai' ? 'AI' : 'U';
    
    msgDiv.innerHTML = `
        <div class="avatar">${avatarStr}</div>
        <div class="text"></div>
    `;
    
    chatHistory.appendChild(msgDiv);
    chatHistory.scrollTop = chatHistory.scrollHeight;
    
    const textContainer = msgDiv.querySelector('.text');
    
    // Typing animation
    for(let i = 0; i < text.length; i++) {
        textContainer.textContent += text.charAt(i);
        chatHistory.scrollTop = chatHistory.scrollHeight;
        await new Promise(r => setTimeout(r, 20)); // typing speed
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
    chatHistory.scrollTop = chatHistory.scrollHeight;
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
                        { id: { videoId: "dQw4w9WgXcQ" }, snippet: { title: `Top 10 Moments in ${query}`, channelTitle: "Cartoon Network", thumbnails: { high: { url: "https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg" } } } },
                        { id: { videoId: "jNQXAC9IVRw" }, snippet: { title: `${query} Evolution (2000-2026)`, channelTitle: "Anime Central", thumbnails: { high: { url: "https://img.youtube.com/vi/jNQXAC9IVRw/hqdefault.jpg" } } } },
                        { id: { videoId: "tPEE9ZwTmy0" }, snippet: { title: `Epic Battles in ${query} Universe`, channelTitle: "Hero Archive", thumbnails: { high: { url: "https://img.youtube.com/vi/tPEE9ZwTmy0/hqdefault.jpg" } } } }
                    ],
                    nextPageToken: '' // No next page for dummy data
                });
            }, 1500);
        });
    }

    const maxResults = 6;
    let url = `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=${maxResults}&q=${encodeURIComponent(query + ' cartoon animation official')}&type=video&safeSearch=strict&key=${YOUTUBE_API_KEY}`;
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
        const channel = video.snippet.channelTitle || "Unknown Channel";
        // Use high res thumbnail or default to standard YouTube img URL format
        const thumbUrl = video.snippet.thumbnails?.high?.url || `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;

        // Skip if videoId is undefined
        if(!videoId) return;

        const card = document.createElement('div');
        card.className = 'video-card hover-card-3d';

        card.innerHTML = `
            <div class="video-thumb-wrapper">
                <img src="${thumbUrl}" alt="${title}">
            </div>
            <div class="video-info">
                <div>
                    <div class="video-title" title="${title}">${title}</div>
                    <div class="video-channel">${channel}</div>
                </div>
                <button class="btn btn-secondary watch-btn" data-videoid="${videoId}">Watch Now</button>
            </div>
        `;

        // Add event listener to the watch button to open the modal
        const watchBtn = card.querySelector('.watch-btn');
        watchBtn.addEventListener('click', () => {
            const videoModal = document.getElementById('videoModal');
            const modalIframe = document.getElementById('modalIframe');
            modalIframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
            videoModal.classList.remove('hidden');
        });

        videoResults.appendChild(card);
    });
}
