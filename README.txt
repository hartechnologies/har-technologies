HAR TECHNOLOGIES ADMIN DASHBOARD
Upload admin.html to the repository root.
Upload assets/admin.js into your existing assets/ folder.
Keep your existing assets/style.css and portal.html.

Then commit to main and open:
https://tqtechnologies7-boop.github.io/tq-technologies/admin.html

Expected existing Supabase tables/columns:
profiles(id, full_name, email, phone, role) with role values admin/client
projects(id, client_id, title, description, status, created_at)
project_messages(id, project_id, sender_id, message, created_at)
Project status values: pending, in_progress, review, completed.

The admin page requires a signed-in Supabase user whose profiles.role is exactly 'admin'.
The website uses the publishable key only. Never put a service_role key in frontend code.
Keep Row Level Security enabled and ensure admin-only policies protect management operations.
