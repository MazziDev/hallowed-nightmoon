<div align="center">
	<img src="/public/next.svg" width="68" alt="Nightmoon logo placeholder" />
	<h1>Hallowed Nightmoon — The Lunar Experience</h1>
	<p>Cinematic 3D moon exploration, poetic storytelling, and a conversational lunar spirit powered by Groq (or any compatible LLM).</p>
</div>

## ✨ Highlights

- **Full-screen 3D moon** with React Three Fiber, PMREM environment lighting, post-processing bloom, and constellations to collect.
- **Landing hero** mixes Framer Motion choreography with a procedural particle nebula and Cloudinary-hosted lunar texture previews.
- **Interactive hotspots** unlock cards combining NASA imagery, scientific facts, and Nightmoon’s poems, with quick access to the chat persona.
- **Nightmoon chat persona** via `/api/chat`, backed by Groq chat completions (LLama 3.1), `/phase` and `/wiki` slash commands, and optional Web Speech TTS playback.
- **Exalted Mode** intensifies shaders, ambient audio (Tone.js), and generates a shareable plaque crafted through Cloudinary transformations.
- **Story scroll** blends GSAP-ready structure with inline `<Canvas>` mini-scenes to visualize lunar phases and cultural chapters.

## 🗺️ Project structure

```
app/
	page.tsx                # Landing cinematic
	explore/MoonScene.tsx   # Main react-three-fiber experience
	encyclopedia/page.tsx   # Animated knowledge scroll
	chat/page.tsx           # IA entry point (opens Nightmoon)
	exalted/page.tsx        # Plaque creation flow
components/
	ChatUI/                 # Drawer, hooks, speech helpers
	HotspotCard/            # NASA facts + poetry overlays
	Loader/SceneLoader.tsx  # Suspense fallback with lunar facts
	Plaque/PlaquePreview.tsx
	landing/                # Hero canvas, feature grid, intro copy
lib/                      # Cloudinary, Groq, NASA helpers
pages/api/                # /api/chat and /api/generatePlaque routes
stores/                   # Zustand store for journey state
utils/                    # Math + moon phase calculations
```

## ⚙️ Setup

1. Install dependencies:

	 ```bash
	 npm install
	 ```

2. Create `.env.local` based on `.env.example` and set:

		 - `GROQ_API_KEY`
	 - `CLOUDINARY_CLOUD_NAME` (+ key/secret if using signed plaques)
	 - `CLOUDINARY_URL_EQUIRECT` pointing to your equirectangular moon texture (recommend `q_auto,f_auto,w_4096`).
	 - Optional: `NEXT_PUBLIC_CLOUDINARY_EQUIRECT_URL` for client hints, `NASA_API_KEY`, Upstash credentials.

3. Start the dev server:

	 ```bash
	 npm run dev
	 ```

	 Visit `http://localhost:3000` and use the **Nightmoon** button to open the chat drawer.

## 💬 Nightmoon chat API

- Endpoint: `POST /api/chat`
- Request: `{ message: string, history?: { role: "user" | "assistant", content: string }[] }`
- Streaming responses are returned as text chunks. Slash commands return JSON payloads:
	- `/phase 2025-11-02` → moon phase details via Day.js algorithm.
	- `/wiki oceanus procellarum` → Wikipedia summary for fast fact references.
- A system prompt ensures Nightmoon’s serene, poetic, and scientifically accurate voice.

## 🌕 3D scene notes

- Texture loading uses Cloudinary PMREM conversions plus a rim-light shader overlay for regolith sheen.
- Performance mode toggles lower segment counts and disables post-processing for mobile devices.
- Tone.js ambient pad/noise loops are opt-in and cleaned up automatically.
- Discover six constellation nodes to trigger Exalted Mode, bloom intensification, and the plaque flow.

## 🖼️ Plaque generation

- Route: `POST /api/generatePlaque`
- Uses Cloudinary on-the-fly text overlays (`Playfair Display` + `Montserrat`) and optional base template (`nightmoon/plaque-base`).
- Returns `{ url: string }` that can be opened, downloaded, or shared directly.

## 🚀 Deployment tips

- Vercel recommended; ensure environment variables are added to the project dashboard.
- Consider enabling [Next.js Image Optimization](https://nextjs.org/docs/app/api-reference/components/image) domains for Cloudinary & NASA (already configured via `next.config.ts`).
- Tone.js requires user interaction before audio playback—UI already prompts via toggle.

## ✅ Scripts

```bash
npm run dev      # start development server with Turbopack
npm run build    # production build
npm run start    # run production build
npm run lint     # lint with Next.js ESLint config
```

Enjoy crafting a lunar letter that is both scientific and poetic. 🌙
