HAR TECHNOLOGIES — WEBSITE PROJECT

Canonical public routes:
- Home: /
- Services: /services/
- About: /about/
- Portfolio: /portfolio/
- Contact: /contact/
- Customer portal: /client-portal/
- Admin dashboard: /admin/

Service routes:
- /services/ai-solutions/
- /services/business-automation/
- /services/digital-marketing/
- /services/graphic-design/
- /services/it-solutions/
- /services/software-development/
- /services/video-production/
- /services/website-development/

Publishing:
- GitHub Pages deploys from the main branch and repository root.
- Merge approved changes into main to publish.
- Legacy .html routes redirect to the canonical routes.
- See HAR-PUBLISHING.md for the site map and platform notes.

Backend:
- Existing Supabase project and data are retained.
- Browser code uses the Supabase publishable key and database RLS.
- Never add a service-role key to client-side files.
