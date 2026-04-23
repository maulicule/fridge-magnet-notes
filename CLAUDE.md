# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Fridge Magnet Party Game** is a real-time multiplayer party game where players communicate secret prompts using a limited set of fridge magnet words. Think "Codenames meets Ransom Note meets Charades" with a retro SMEG fridge aesthetic.

**Core Gameplay Loop:**
1. Players receive unique secret prompts (e.g., "Explain YouTube to a time traveler")
2. All share the same pool of 40 magnet words per round
3. Players drag magnets to construct clues for their prompt
4. Notes pass round-robin for guessing
5. Scoring includes mutual ratings (1-3 points) and group style points

## Tech Stack

- **Frontend:** Next.js 15+ with App Router, React, TypeScript
- **Real-Time Database:** InstantDB (handles sync, presence, rooms)
- **AI Integration:** Anthropic Claude API (prompt + word pool generation)
- **Styling:** Tailwind CSS with custom SMEG-inspired pastel design tokens
- **Drag-and-Drop:** @dnd-kit (mobile + desktop optimized)
- **Deployment:** Vercel

## Development Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Run production build locally
npm start

# Lint code
npm run lint

# Type check
npx tsc --noEmit
```

## Project Structure

```
/app                      # Next.js App Router pages
  /page.tsx               # Landing page (create/join room)
  /room/[code]/page.tsx   # Game room (lobby → game → results)
  /api/                   # API routes
    /generate-content/    # Claude API integration
/components
  /game/                  # Game-specific components
    /MagnetBoard.tsx      # Drag-and-drop magnet interface
    /WordPool.tsx         # Available words display
    /ConstructionZone.tsx # Player's magnet arrangement area
    /GuessPhase.tsx       # Guessing interface
    /RevealPhase.tsx      # Reveal sequence UI
  /lobby/                 # Pre-game lobby components
  /ui/                    # Reusable UI components
/lib
  /instant.ts             # InstantDB client setup
  /ai/                    # Claude API integration
  /game-logic/            # Game state management
    /round-robin.ts       # Note passing logic
    /scoring.ts           # Point calculation
    /timer.ts             # Phase timing logic
/types
  /game.ts                # Core game type definitions
  /instant.ts             # InstantDB schema types
/hooks                    # Custom React hooks
  /useGameState.ts        # Real-time game state
  /usePresence.ts         # Player presence tracking
  /useMagnetDrag.ts       # Drag-and-drop logic
/config
  /design-tokens.ts       # SMEG color palette + typography
```

## Data Model (InstantDB Schema)

### Core Entities

**rooms**
- 6-character shareable code (e.g., "FRIDGE")
- Host ID, status ("lobby" | "playing" | "finished")
- Settings: totalRounds (3-10, default 5), spectatorsCanVote
- Current phase tracking: currentRound, currentPhase ("build" | "guess" | "reveal")
- phaseEndsAt timestamp for client synchronization
- Auto-cleanup after 25 minutes of inactivity

**players**
- Linked to room via roomId
- joinOrder determines round-robin sequence
- isSpectator flag (can vote if host allows)
- isConnected for presence tracking
- Running score across all rounds

**rounds**
- One per game round, linked to room
- wordPool: 40 words (10 hint words + 30 common words)
- Word pool evolution: 10 words replaced each subsequent round
- Status tracking

**playerRounds**
- Links player to specific round
- secretPrompt: unique AI-generated prompt per player
- magnetArrangement: array of {wordIndex, x, y, rotation}
- assignedGuesserId: determined by round-robin logic
- Scoring fields: clueGiverScore, guesserScore, noteStylePoints, guessStylePoints

**styleVotes**
- Tracks individual style point votes
- voteType: "note" | "guess"
- Points: 0 or 1 per voter

## Key Architecture Patterns

### Round-Robin Note Passing

Players are ordered by `joinOrder`. Each player's note goes to the next player in sequence:
```
A → B → C → D → A
```
Every player both creates a note (clue-giver) and guesses another's note (guesser).

Implementation: `lib/game-logic/round-robin.ts` uses modulo arithmetic on `joinOrder`.

### Three-Phase Round Structure

**Phase 1: Build (60s)**
- Each player drags magnets from shared pool to construct their clue
- Magnet positions stored locally until phase ends
- Host can extend time (+30s)
- Server enforces phase transition via `phaseEndsAt` timestamp

**Phase 2: Guess (45s)**
- Notes assigned via round-robin
- Players type free-text guess
- Guesses stored server-side (not visible until reveal)

**Phase 3: Reveal (Untimed, Auto-Advance)**
- Iterates through all player reveals (10s per step)
- Shows: magnet note → guess → original prompt
- Mutual scoring (1-3 points each way)
- Group style points (thumbs up from others)
- Host can pause/navigate

### Timer Synchronization

- Server is source of truth: `phaseEndsAt` timestamp stored in room
- Clients compute remaining time: `phaseEndsAt - Date.now()`
- InstantDB real-time subscriptions handle automatic sync
- Host can extend: server adds 30s to `phaseEndsAt`

### AI Content Generation

**On Round Start:**
Call Claude API to generate N prompts + 40-word pool in one request:
```typescript
{
  prompts: string[],  // N unique prompts (one per active player)
  wordPool: string[]  // 10 hint words + 30 common words
}
```

**On Subsequent Rounds:**
Request new prompts + 10 replacement words. Maintain 30 words from previous round for continuity.

**Prompt Engineering:**
- Prompts are "charade-style" scenarios (e.g., "Tell someone a donkey ran away with your pants")
- Hint words loosely related to prompts but not too obvious
- Balanced difficulty: accessible yet creative

Implementation: `app/api/generate-content/route.ts`

### Magnet Drag-and-Drop

- **Library:** @dnd-kit (supports touch + mouse, mobile-optimized)
- **Single-use words:** Each word exists once in pool; dragging removes it from pool
- **Return to pool:** Drag magnet back to pool area to "release" it
- **Visual style:**
  - Random rotation ±7° per magnet for organic feel
  - Pastel colors: coral, lavender, butter yellow, sky blue, peach
  - Rounded rectangles with subtle shadow
- **Responsive:** Vertical layout (mobile), horizontal layout (desktop)

### Host Controls & Succession

- **Host privileges:** Start game, extend time, kick players, pause reveal
- **Succession:** If host leaves, next player by `joinOrder` becomes host
- **Enforcement:** Server validates host ID before accepting control commands

### Spectator Mode

- Players can toggle to spectator (not dealt prompts, don't participate in guessing)
- Can award style points if `spectatorsCanVote` setting enabled by host
- Minimum 2 active (non-spectator) players required to start game

## Design System

### Color Palette (Retro SMEG Aesthetic)

```typescript
// config/design-tokens.ts
colors: {
  fridge: '#B8E0D2',      // Soft mint green (background)
  magnets: {
    coral: '#FFB5A7',
    lavender: '#E2D1F9',
    yellow: '#FFEAA7',
    skyBlue: '#A8D8EA',
    peach: '#FFCDB2',
  },
  text: '#2D3436',        // Dark charcoal
  accent: '#FDF6E3',      // Warm cream
}
```

### Typography
- **Magnets:** Nunito or Quicksand (rounded sans-serif)
- **Headers:** Fredoka One (friendly display font)
- **Body:** System sans-serif

### Responsive Breakpoints
- **Mobile:** < 768px (vertical layout: pool top, construction bottom)
- **Tablet:** 768px - 1024px (similar to mobile, more spacious)
- **Desktop:** > 1024px (horizontal layout: pool left, construction right)

## Key Edge Cases

| Scenario | Handling |
|----------|----------|
| Player disconnects mid-round | Mark `isConnected: false`, skip in reveal, redistribute note if in Phase 1 |
| Host leaves | Transfer to next player by `joinOrder` |
| Only 1 player remains | Pause game, return to lobby |
| Player doesn't submit | Empty guess/note shown, can still receive style points |
| AI API failure | Fallback to pre-seeded prompt/word list, retry once |
| Timer desync | Server `phaseEndsAt` is source of truth |

## Real-Time Event Patterns

InstantDB subscriptions handle most real-time sync. Key events:

- **player-joined/left:** Broadcast to all in room (via `players` table subscription)
- **game-started:** Update room status, create first round
- **phase-changed:** Update `currentPhase` and `phaseEndsAt` in room
- **magnet-moved:** Local state only (not synced until phase ends)
- **guess-submitted:** Write to `playerRounds.guess` (hidden until reveal)
- **score-awarded:** Update after both players submit scores
- **style-vote-cast:** Create `styleVotes` record, aggregate in real-time

## MVP Scope

**In Scope:**
- Room creation/joining with 6-char codes
- Guest usernames (no authentication)
- 3-phase gameplay (build, guess, reveal)
- AI-generated prompts and word pools
- Drag-and-drop magnet board
- Mutual scoring + group style points
- Final leaderboard and highlights
- Mobile-first responsive design

**Out of Scope (Future):**
- User accounts/auth
- Sound effects
- Custom prompt packs
- Share/export features
- Persistent stats

## Important Development Notes

### InstantDB Usage

- Use `useQuery` for real-time subscriptions to game state
- Use `transact` for atomic state updates (e.g., phase transitions)
- Leverage `presence` API for player connection status
- Room cleanup: implement cron job checking `lastActivityAt`

### Performance Considerations

- Debounce magnet position updates (local state until phase ends)
- Paginate reveal phase (render one at a time, not all upfront)
- Lazy load word pool (virtual scrolling for 40+ words on mobile)
- Optimize re-renders: memoize magnet components

### Security & Validation

- Server-side validation for:
  - Host-only actions (start game, extend time, kick)
  - Phase transition timing (prevent client manipulation)
  - Score bounds (1-3 for mutual, 0-1 for style)
- Rate limiting on AI API calls (prevent spam room creation)
- Sanitize usernames and guesses (XSS prevention)

### Testing Strategy

- Unit tests: Round-robin logic, scoring calculations, timer utilities
- Integration tests: Room lifecycle, phase transitions
- E2E tests: Full game flow (create → play → score → results)
- Manual testing: Cross-device (mobile + desktop), latency simulation

## Getting Started (New Developer)

1. Clone repository
2. Install dependencies: `npm install`
3. Set up environment variables:
   ```
   NEXT_PUBLIC_INSTANT_APP_ID=<your-instant-app-id>
   ANTHROPIC_API_KEY=<your-claude-api-key>
   ```
4. Run dev server: `npm run dev`
5. Open http://localhost:3000
6. Create a room and test with multiple browser tabs

## Useful Resources

- InstantDB Docs: https://docs.instantdb.com/
- @dnd-kit Docs: https://docs.dndkit.com/
- Anthropic API: https://docs.anthropic.com/
- PRD: See project root for full Product Requirements Document
