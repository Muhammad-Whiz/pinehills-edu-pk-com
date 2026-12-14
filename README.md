# Pine Hills INAHS - Official Website

World-class website for Pine Hills Institute of Nursing & Allied Health Sciences, Abbottabad (pinehills.edu.pk rebuild). All institutional content, images, logo and videos scraped from the real site; design is a hybrid of Locomotive, Lusion, Studio Freight, Monolith, Resn, Apple, Polestar, Aesop, RIMOWA, Bang & Olufsen, Active Theory, Rive, Linear and Stripe.

## Stack
- Next.js 16 App Router + TypeScript strict
- Tailwind 4 (pine/gold/cream palette scraped from the brand) + shadcn/ui
- Prisma + SQLite (runtime DDL bootstrap on serverless)
- Motion system: lenis-style smooth scroll, custom cursor, split-text rises, parallax, marquees, count-ups, magnetic buttons

## Features
- 12 public pages, each with its own visual identity: Home (12 sections), About, Academics, Admissions, Fee Structure, Apply, Leadership, Campus Life, News (+ article pages), Recognition, Welfare Hub, Contact
- Working admissions pipeline: 4-step validated application form -> /api/admissions -> reference number -> admin review workflow
- Full CMS: admin edits every content key (hero, ticker, about, contact, CTA), plus Programs, Faculty, News, Gallery, Subscribers CRUD
- Admin auth: HMAC-signed HttpOnly session cookie, proxy-guarded routes
- Real data: 8 programs with official PKR fee schedules, KMU/PNC/PHC/HERA/AHPC/HEC recognitions, 3 clinical partner hospitals, founder/CEO/ED leadership, Board of Governors, 4 news posts, 14 gallery items, 22-resource welfare directory

## Admin
- /admin (password in ADMIN_PASSWORD env)
- Health: /api/health

## Credit
Designed & developed by Muhammad Whiz - https://muhammadwhiz.vercel.app
