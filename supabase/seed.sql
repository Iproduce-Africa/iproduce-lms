-- DEVELOPMENT SEED — optional.
-- Populates demo courses so the admin dashboard and course pages have
-- content before the course builder writes real courses. Do NOT run in
-- production. Enrollments and activity events are intentionally not
-- seeded: they reference real users and accumulate from app usage.

insert into public.courses
  (title, description, instructor_name, category_id, status, thumbnail_url, created_at)
values
  (
    'Modern Agricultural Systems 101',
    'Foundations of contemporary farming systems.',
    'Dr. Sarah Chen',
    (select id from public.categories where slug = 'agriculture'),
    'published',
    '/images/courses/sustainable-farming.jpg',
    now() - interval '10 days'
  ),
  (
    'Digital Marketing for Agribusiness',
    'Grow agricultural brands through digital channels.',
    'Mark Thompson',
    (select id from public.categories where slug = 'business'),
    'published',
    '/images/courses/agri-marketing.jpg',
    now() - interval '14 days'
  ),
  (
    'Export Logistics for Farm Produce',
    'Move fresh produce across borders efficiently.',
    'Prof. Alan Turing',
    (select id from public.categories where slug = 'agriculture'),
    'published',
    '/images/courses/export-logistics.jpg',
    now() - interval '17 days'
  ),
  (
    'IoT in Modern Farming',
    'Sensors, telemetry, and automation on the farm.',
    'Alex Rivera',
    (select id from public.categories where slug = 'technology'),
    'published',
    '/images/courses/iot-farming.jpg',
    now() - interval '20 days'
  ),
  (
    'Regenerative Agriculture in Practice',
    'Soil-first approaches for long-term productivity.',
    'Maria Gonzales',
    (select id from public.categories where slug = 'sustainable-development'),
    'draft',
    '/images/courses/precision-agriculture.jpg',
    now() - interval '2 days'
  ),
  (
    'Drone & Satellite Crop Analytics',
    'Remote sensing for precision crop management.',
    'Dr. Sarah Chen',
    (select id from public.categories where slug = 'technology'),
    'published',
    '/images/courses/crop-management.jpg',
    now() - interval '24 days'
  ),
  (
    'Agri-Business Finance Essentials',
    'Financial planning for agricultural ventures.',
    'Mark Thompson',
    (select id from public.categories where slug = 'business'),
    'draft',
    '/images/courses/farming-intro.jpg',
    now() - interval '27 days'
  ),
  (
    'Farm Operations & Team Management',
    'Run productive teams and operations at scale.',
    'James Okonkwo',
    (select id from public.categories where slug = 'management'),
    'published',
    '/images/courses/export-logistics.jpg',
    now() - interval '30 days'
  );
