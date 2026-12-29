# Pas à pas

Guided ankle rehab at home, in French, made for a phone. Next.js, no database: progress stays on the phone (localStorage).

- `lib/program.ts`: exercises, doses, warnings, rest times
- `components/Scene.tsx`: the twelve animations, `components/anatomy.tsx`: the foot, leg and figure they are drawn from
- `components/Player.tsx`: guided session and balance stopwatch
- `public/illustrations`: still-life pictures, generated once. The app never calls an AI service and needs no key.

```bash
npm install
npm run dev
```

To redo a picture: `OPENAI_KEY_FILE=/path/to/keyfile npm run images -- accueil`

Deploys to Vercel as is, with no environment variables.
