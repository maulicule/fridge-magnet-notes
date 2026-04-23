# Fridge Magnet Party Game

A real-time multiplayer party game where players communicate secret prompts using a limited set of fridge magnet words. Think "Codenames meets Ransom Note meets Charades" with a charming retro SMEG fridge aesthetic.

## Game Concept

- Players join a room and receive unique secret prompts (e.g., "Explain YouTube to a time traveler")
- Everyone shares the same pool of 40 fridge magnet words per round
- Players drag magnets to construct clues for their prompt
- Notes pass "around the table" (round-robin) for guessing
- Points awarded for good clues, good guesses, and crowd-favorite moments

## Tech Stack

- **Frontend:** Next.js 15 with App Router, React 19, TypeScript
- **Real-Time Database:** InstantDB (handles sync, presence, rooms)
- **AI Integration:** Anthropic Claude API (prompt + word pool generation)
- **Styling:** Tailwind CSS v4 with custom SMEG-inspired design tokens
- **Drag-and-Drop:** @dnd-kit

## Getting Started

### Prerequisites

- Node.js 20+ and npm
- InstantDB account and app ID
- Anthropic API key

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/fridge-magnet-notes.git
cd fridge-magnet-notes
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your credentials:
```
NEXT_PUBLIC_INSTANT_APP_ID=your_instant_app_id
ANTHROPIC_API_KEY=your_anthropic_api_key
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

### Development Commands

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm start        # Run production build
npm run lint     # Lint code
```

## Project Structure

See [CLAUDE.md](./CLAUDE.md) for detailed architecture documentation.

```
/app                 # Next.js App Router pages
/components          # React components
  /game             # Game-specific components
  /lobby            # Lobby components
  /ui               # Reusable UI components
/lib
  /ai               # Claude API integration
  /game-logic       # Game logic utilities
/types              # TypeScript type definitions
/hooks              # Custom React hooks
/config             # Configuration and design tokens
```

## Key Features (MVP)

- Room creation/joining with 6-character codes
- Guest usernames (no authentication required)
- Host controls (settings, kick, start game)
- 3-phase gameplay (build, guess, reveal)
- AI-generated prompts and word pools
- Drag-and-drop magnet board
- Round-robin note passing
- Mutual scoring + group style points
- Final leaderboard and highlights
- Mobile-first responsive design

## Contributing

See [CLAUDE.md](./CLAUDE.md) for development guidelines and architecture details.

## Deploy on Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new).

Make sure to add your environment variables in the Vercel project settings.
