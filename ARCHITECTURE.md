# FinSight AI frontend architecture

- **config/**: Shared application branding.
- **app/**: Next.js route entry points and site-wide styles. Routes delegate to feature views.
- **features/**: Business-specific views, components, hooks, styles and pure helpers.
- **components/**: Shared layout, form, UI and financial presentation components.
- **hooks/**: Reusable data fetching, theme and process feedback.
- **services/**: Domain-specific REST calls; api-client owns transport and error handling, session.service owns credentials. finance-api is a compatibility facade for older callers/tests.
- **models/**: Backend DTOs and shared types.
- **utils/**: Reusable formatting and finance summaries.
- **context/AppContext.tsx**: Commented import shortcuts. It is not global React state.
- **styles/**: Common records, modal and notification styles.
- **tests/**: Automated checks for the same production helpers and API contracts.

When adding a feature, keep the route small, use domain services, and extract a component or hook only when it has a clear responsibility or is reusable. The backend remains the source of truth for saved account balances. Never calculate the persisted account balance in the UI or store financial credentials outside the authenticated tab.

Run: npm run lint, npm run build, node --test tests/*.test.mjs
