<div align="center">
  <img src="assets/har-logo.svg" alt="H.A.R. — HAR Technologies" width="360">
  <h1>HAR Technologies</h1>
  <p><strong>Ideas • Innovation • Impact</strong></p>
  <p>Digital services, custom software, automation, AI and creative technology.</p>
  <p><a href="https://hartechnologies.github.io/">Open the website</a></p>
</div>

## Website routes

- Home: `/`
- Services: `/services/`
- Updates & posts: `/updates/`
- About: `/about/`
- Portfolio: `/portfolio/`
- Contact: `/contact/`
- Customer portal: `/client-portal/`
- Admin: `/admin/`

## Eight service categories

1. IT & Technical Solutions
2. Custom Software Development
3. Video Production & Editing
4. Graphic Designing
5. Digital Marketing
6. Business Automation
7. Website Development
8. AI Solutions & Chatbots

## Technology and publishing

The public website is a static HTML/CSS/JavaScript site published with GitHub Pages from the `main` branch and repository root. The target canonical address is [https://hartechnologies.github.io/](https://hartechnologies.github.io/), using the GitHub user-site repository named `hartechnologies.github.io`. Rename the existing repository in GitHub Repository Settings → General → Repository name to `hartechnologies.github.io` to activate the root URL.

The admin dashboard and customer portal connect to the existing Supabase project using its browser publishable key; all database access remains protected by Row Level Security.

See [HAR-PUBLISHING.md](HAR-PUBLISHING.md) for route and deployment notes, and [BRAND-GUIDE.md](BRAND-GUIDE.md) for the visual identity.

**Security:** Never place a Supabase service-role key or other secret in public frontend files.
