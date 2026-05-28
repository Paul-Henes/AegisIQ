# Contributing to AegisIQ

Thank you for your interest in contributing. AegisIQ is an open-source AI governance and cyber risk tool designed to be practical and accessible.

## How to Contribute

### Reporting Issues

- Use GitHub Issues to report bugs or suggest features
- Provide clear steps to reproduce bugs, including browser and Node.js version
- For security vulnerabilities, do not open a public issue — contact the maintainer directly

### Submitting Pull Requests

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/your-feature-name`
3. Make your changes following the code style below
4. Ensure `npm run build` and `npx tsc --noEmit` pass with no errors
5. Open a pull request with a clear description of what changed and why

### Code Style

- **TypeScript**: All code must be fully typed. Avoid `any`.
- **Components**: Keep components focused. If a component grows beyond ~150 lines, consider splitting it.
- **Imports**: Use `@/` alias for all internal imports.
- **Comments**: Only add comments when the *why* is non-obvious. Avoid restating what the code does.
- **Data**: Keep mock data in `src/lib/data/mock-data.ts`. Do not scatter sample data across components.
- **Scoring logic**: Changes to the risk scoring methodology belong in `src/lib/scoring/risk-scoring.ts`.

### What Counts as a Good Contribution

- Bug fixes with a clear reproduction case
- New framework mappings (e.g., CCPA, NIS2, DORA)
- Improved assessment factor descriptions
- Accessibility improvements
- Additional chart types for existing data
- Supabase / Prisma integration
- PDF export implementation
- Unit tests for scoring functions

### What to Avoid

- Adding dependencies without discussing first
- Redesigning the layout without prior agreement
- Changing scoring weights without documented rationale
- Making compliance claims beyond "readiness signals"

## Development Setup

```bash
git clone https://github.com/your-username/aegisiq.git
cd aegisiq
npm install
cp .env.example .env.local
npm run dev
```

## Questions

Open a GitHub Discussion for questions or ideas that aren't bugs or features.
