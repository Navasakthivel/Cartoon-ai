# CartoonVerse AI

CartoonVerse AI is a futuristic, visually engaging web application that allows users to explore cartoon universes, superhero battles, and anime content using an AI-powered conversational search interface. The platform seamlessly integrates with the YouTube Data API to fetch and display relevant video content based on user queries directly within the app.

## Features

- 🌌 **Futuristic Neon UI**: A sleek, dark-themed design with glowing elements, glassmorphism, and smooth animations.
- 💬 **AI Chatbot Search**: A conversational search interface where users can ask the "AI" to find cartoon videos (e.g., "Ben 10 universe", "Pokemon battles").
- 📺 **YouTube Integration**: Seamless integration with the YouTube Data API v3 to fetch and display actual YouTube videos based on your search. Includes dummy fallback data if the API key is missing.
- 📱 **Fully Responsive**: Mobile-friendly layout with a collapsible hamburger navigation menu, ensuring a great experience on any device.
- ✨ **Dynamic Particles Effect**: Animated floating particles in the background for a modern, immersive aesthetic.
- 🔄 **Pagination**: "See More Videos" functionality to load additional search results effortlessly.

## Technologies Used

- **HTML5**: Semantic structure.
- **CSS3**: Vanilla CSS for styling, including custom properties (variables), Flexbox/Grid layouts, animations, and media queries for responsiveness.
- **JavaScript (ES6+)**: Handles the chatbot UI logic, DOM manipulation, particle effects, and asynchronous API fetching.
- **YouTube Data API v3**: Used to retrieve real-time video search results.
- **Vite** (Optional/Implied): Code accommodates `.env` variables via `import.meta.env` for secure API key injection.

## Setup & Installation

To run this project locally, follow these steps:

1. **Clone the repository** (if applicable) or download the project files.
2. **Obtain a YouTube Data API v3 Key**:
   - Go to the [Google Cloud Console](https://console.cloud.google.com/).
   - Create a new project and enable the **YouTube Data API v3**.
   - Generate an API Key under Credentials.
3. **Configure the API Key**:
   - Open `js/script.js`.
   - By default, the app tries to load the key from a Vite environment variable `import.meta.env.VITE_YOUTUBE_API_KEY`.
   - Alternatively, you can directly replace the placeholder string assigned to `YOUTUBE_API_KEY` near the top of the file with your actual API key.
4. **Run the App**:
   - You can simply open `index.html` in any modern web browser.
   - For the best experience (and to avoid CORS or module loading issues), serve the files using a local development server (like VS Code Live Server, or running `npx serve` or `npm run dev` if using Vite).

## Project Structure

```
├── assets/
│   ├── cartoonverse_bg.png     # Background image
│   └── chip.png                # AI Logo/Favicon
├── css/
│   └── style.css               # Main stylesheet (neon themes, animations, layout)
├── js/
│   └── script.js               # Application logic (search, YouTube API, chat UI)
├── index.html                  # Main HTML structure
└── README.md                   # Project documentation
```

## Usage

1. Open the website.
2. Navigate to the **AI Search** section.
3. Type a query in the input box (e.g., "Naruto epic fights") and press **Enter** or click **Send**.
4. The AI will respond in the chat interface, and a grid of relevant YouTube videos will appear below.
5. Click **See More Videos** to fetch additional results.

## License

&copy; 2026 CartoonVerse AI. All rights reserved.
