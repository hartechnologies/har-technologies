HAR TECHNOLOGIES PORTAL UPGRADE

Files:
- portal.html              Replace the existing root portal.html
- assets/portal.js         Upload into the existing assets folder

Important:
1. Keep your existing assets/style.css and assets/site.js.
2. This portal uses your Supabase project URL and publishable key.
3. The publishable key is intended for browser use; never put a secret/service-role key in frontend files.
4. Ensure the database tables and RLS policies have been created.
5. The SQL policies from the initial setup should be reviewed before production use.
6. Register a test customer account and test that it can only see its own projects.
7. Admin access is determined by public.profiles.role = 'admin'.

After uploading both files to the repository root / assets folder, wait for GitHub Pages deployment and open:
https://tqtechnologies7-boop.github.io/tq-technologies/portal.html

This is a frontend starter. Before using with real customer data, conduct the security checks listed above.
