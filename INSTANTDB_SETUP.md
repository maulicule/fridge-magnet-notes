# InstantDB Schema Setup Guide

## Issue
If you're stuck at "Joining room..." it's likely because the InstantDB schema hasn't been configured yet.

## Setup Steps

1. **Go to InstantDB Dashboard**
   - Visit: https://instantdb.com/dash
   - Select your app: `2ea20daa-a53a-4a70-8fa1-5724250efd66`

2. **Create Schema**

   Click on "Schema" in the left sidebar, then add these entities:

   ### Entity: `rooms`
   ```
   - id (string, required)
   - code (string, required)
   - hostId (string, required)
   - status (string, required)
   - settings (json, required)
   - currentRound (number, required)
   - currentPhase (string, required)
   - phaseEndsAt (number, required)
   - createdAt (number, required)
   - lastActivityAt (number, required)
   ```

   ### Entity: `players`
   ```
   - id (string, required)
   - roomId (string, required)
   - username (string, required)
   - isSpectator (boolean, required)
   - joinOrder (number, required)
   - score (number, required)
   - isConnected (boolean, required)
   ```

   ### Entity: `rounds`
   ```
   - id (string, required)
   - roomId (string, required)
   - roundNumber (number, required)
   - wordPool (json, required)
   - status (string, required)
   ```

   ### Entity: `playerRounds`
   ```
   - id (string, required)
   - roundId (string, required)
   - playerId (string, required)
   - secretPrompt (string, required)
   - magnetArrangement (json, required)
   - assignedGuesserId (string, required)
   - guess (string, required)
   - clueGiverScore (number, required)
   - guesserScore (number, required)
   - noteStylePoints (number, required)
   - guessStylePoints (number, required)
   ```

   ### Entity: `styleVotes`
   ```
   - id (string, required)
   - playerRoundId (string, required)
   - voterId (string, required)
   - voteType (string, required)
   - points (number, required)
   ```

3. **Set up Relationships**

   Add these links between entities:
   - `rooms` → `players` (one to many)
   - `rooms` → `rounds` (one to many)
   - `rounds` → `playerRounds` (one to many)
   - `playerRounds` → `styleVotes` (one to many)

4. **Save Schema**

   Click "Save" to apply the schema changes.

5. **Refresh Your App**

   Once the schema is saved, refresh your browser and try creating a room again.

## Alternative: Quick Schema JSON

If InstantDB supports schema import, you can use this JSON:

```json
{
  "entities": {
    "rooms": {
      "id": "string",
      "code": "string",
      "hostId": "string",
      "status": "string",
      "settings": "json",
      "currentRound": "number",
      "currentPhase": "string",
      "phaseEndsAt": "number",
      "createdAt": "number",
      "lastActivityAt": "number"
    },
    "players": {
      "id": "string",
      "roomId": "string",
      "username": "string",
      "isSpectator": "boolean",
      "joinOrder": "number",
      "score": "number",
      "isConnected": "boolean"
    },
    "rounds": {
      "id": "string",
      "roomId": "string",
      "roundNumber": "number",
      "wordPool": "json",
      "status": "string"
    },
    "playerRounds": {
      "id": "string",
      "roundId": "string",
      "playerId": "string",
      "secretPrompt": "string",
      "magnetArrangement": "json",
      "assignedGuesserId": "string",
      "guess": "string",
      "clueGiverScore": "number",
      "guesserScore": "number",
      "noteStylePoints": "number",
      "guessStylePoints": "number"
    },
    "styleVotes": {
      "id": "string",
      "playerRoundId": "string",
      "voterId": "string",
      "voteType": "string",
      "points": "number"
    }
  }
}
```

## Troubleshooting

If you still see errors after setting up the schema:
1. Check browser console for specific error messages
2. Verify all field names match exactly (case-sensitive)
3. Make sure all required fields are marked as required
4. Try clearing localStorage and creating a new room
