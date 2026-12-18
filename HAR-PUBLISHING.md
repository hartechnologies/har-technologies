# HAR Technologies — website and publishing map

## Brand
- Public brand: **HAR Technologies**
- Monogram: **H.A.R.**
- Name expansion: **Haidar Ali Renaissance**
- Tagline: **Ideas • Innovation • Impact**

## Current publishing platform
The site currently uses GitHub Pages from the repository's `main` branch and repository root. Merging approved changes into `main` triggers the Pages deployment. No customer data or Supabase schema is stored in the static website files.

## Canonical public routes
- Home: `/`
- Services: `/services/`
- Service details: `/services/<service>/`
- About: `/about/`
- Portfolio: `/portfolio/`
- Contact: `/contact/`
- Customer portal: `/client-portal/`
- Admin: `/admin/`

## Service routes
- `/services/ai-solutions/`
- `/services/business-automation/`
- `/services/digital-marketing/`
- `/services/graphic-design/`
- `/services/it-solutions/`
- `/services/software-development/`
- `/services/video-production/`
- `/services/website-development/`

## Legacy URLs
Old `.html` pages are lightweight redirects to the new routes. Keep them until search engines and customer bookmarks have moved to the new URLs.

## Customer systems
- The admin dashboard and customer portal now have canonical clean routes.
- Supabase project reference, API URL, publishable key, authentication users, tables, RLS policies and customer/project records remain unchanged.
- Existing WhatsApp enquiry flow remains active.

## Repository and URL limitation
The GitHub repository is still named `tq-technologies`, so the public GitHub Pages URL still contains that slug. The connected GitHub actions can edit files and branches but do not expose the repository Settings rename operation. To change the Pages URL to a HAR-named path, the repository owner must rename the repository in GitHub **Settings → General → Repository name**. After that change, update the absolute URLs in `sitemap.xml` and `robots.txt`. The route pages use relative asset and internal links, so their route structure does not depend on the repository slug.

A custom domain such as `hartechnologies.com` is not configured because no domain was supplied or verified. Add a domain only after it is registered and DNS access is available.

## Supabase project label
Supabase project display name remains `TQ-Technologies's Project`. The connected Supabase tools do not expose a project rename action. The project owner can change the display name in Supabase Dashboard → Project Settings → General. Do not change the project reference or API credentials as part of a visual/name rebrand.
