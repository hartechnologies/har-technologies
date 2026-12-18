HAR TECHNOLOGIES — CUSTOMER PORTAL AND ADMIN

Canonical URLs:
- Customer portal: /client-portal/
- Admin dashboard: /admin/

Both pages use the shared assets/style.css and existing JavaScript files:
- portal.js
- admin.js
- assets/site.js

The system continues to use the existing Supabase project, authentication users, profiles, projects, messages, notifications and Row Level Security policies. No database migration is required for this route reorganization.

Publishing:
GitHub Pages publishes the main branch from the repository root. Merge approved route changes into main to publish them. Old portal.html and admin.html URLs redirect to the new canonical routes.
