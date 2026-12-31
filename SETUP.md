# WhirlpoolAI setup

## Frontend environment

Copy `.env.example` to `.env.local` inside `frontend/` and fill in the Firebase Web App configuration values from Firebase Console → Project settings → Your apps.

Set these server-only variables too:
- `HF_TOKEN`: a Hugging Face token with permission to use your private Space (if the Space is public, configure the token according to your deployment needs).
- `HF_SPACE_ID`: `adityamishra912/whirlpoolai` (or the exact owner/space name shown in Hugging Face).

Never prefix `HF_TOKEN` with `NEXT_PUBLIC_`.

Install dependencies from `frontend/` with `npm install`, then run `npm run dev`. The package manifest now includes Firebase and GSAP; npm install must refresh the lockfile before using `npm ci` in CI/deployment.

## Firebase setup

1. Create a Firebase project and register a Web app.
2. Enable Authentication → Email/Password and Google providers.
3. Create a Cloud Firestore database.
4. Deploy the repository's `firestore.rules` rules in Firestore → Rules.
5. Add the initial model document below to the `models` collection. Use document ID `qwen-3.5-2b`.

```json
{
  "id": "qwen-3.5-2b",
  "Name": "Qwen 3.5 2B",
  "Mid": "Qwen/Qwen3.5-2B",
  "Tools": [],
  "Provider": "Hugging Face",
  "Enabled": true
}
```

The dashboard only displays documents where `Enabled` is `true`. The currently deployed Gradio Space serves Qwen/Qwen3.5-2B. Do not enable other model documents until a corresponding server-side inference route is implemented; unsupported model IDs are rejected by the chat API.

## Firestore collections

- `users/{firebaseUid}`: `id`, `Name`, `Email`, `Mode` (`EMAIL` or `GOOGLE`), `Platform` (`WHIRLPOOL`), `PhotoURL`, `CreatedAt`, `LastLoginAt`.
- `models/{modelId}`: `id`, `Name`, `Mid`, `Tools`, `Provider`, `Enabled`.
- `chats/{chatId}`: `uid`, `mid`, `modelId`, `title`, `createdAt`, `updatedAt`.
- `chatHistory/{messageId}`: `chatId`, `uid`, `role`, `message`, `createdAt`.

Firebase Authentication stores and verifies passwords. Passwords, including hashes, are intentionally not copied into Firestore. The user document is keyed by the Firebase UID.

## Important implementation notes

- The existing Hugging Face Gradio connection remains in `src/app/api/chat/route.ts`.
- Chat messages are persisted as individual `chatHistory` documents, rather than one growing array in a chat document.
- Firestore rules restrict user documents and chat data to the authenticated owner. Model writes are intentionally disabled for client users; add models from the Firebase Console or a trusted admin environment.
- The chat API currently has no Firebase Admin ID-token verification or per-user rate limiting. Before a public launch, add server-side auth verification and abuse/rate controls to protect the Hugging Face Space from unauthorised usage.
