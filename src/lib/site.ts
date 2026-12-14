// Site content model: every key here can be overridden from the admin CMS
// (SiteContent table). Values below are the real scraped institutional text.
export const CONTENT_DEFAULTS: Record<string, string> = {
  'ticker.items':
    'Session 2026 Admissions Open · Apply Now · Limited Seats Available · LAST ADMISSION DATE: DECEMBER 15 · Apply Before It Closes · Secure Your Future Today',
  'hero.kicker': 'Pine Hills Institute of Nursing & Allied Health Sciences',
  'hero.title': 'Where Compassion Meets Excellence.',
  'hero.sub':
    'Welcome to Pine Hills Institute of Nursing and Allied Health Sciences, Abbottabad. Building the next generation of skilled, compassionate healthcare professionals.',
  'about.statement': 'A premier institute for the caregivers of tomorrow.',
  'about.body':
    'Welcome to Pine Hills Institute of Nursing and Allied Health Sciences (INAHS) Abbottabad. Founded with a vision to nurture compassionate healthcare leaders, we seamlessly bridge theoretical knowledge and practical clinical mastery in modern medicine.',
  'mission':
    'To empower the next generation of healthcare professionals with quality education, hands-on training, and holistic development, enabling them to meet the dynamic challenges of the medical and healthcare industry.',
  'vision':
    'To be recognized as a center of excellence in nursing and allied health sciences across Pakistan, producing graduates who are not only competent but also compassionate in serving humanity.',
  'contact.phone1': '0992-390409',
  'contact.phone2': '+92 340 599 9665',
  'contact.email': 'pinehillsahs@gmail.com',
  'contact.address': 'Pine Hills Kalapul, Murree Rd, Abbottabad, 22010',
  'contact.hours': 'Monday - Saturday, 08:00 AM - 03:00 PM · Sunday off',
  'contact.maps': 'https://maps.google.com/?q=Pine+Hills+Kalapul+Murree+Rd+Abbottabad',
  'social.facebook': 'https://www.facebook.com/pinehills.edu.pk',
  'scholarships.note':
    'Scholarships are available for deserving undergraduate and graduate students. Contact the admission office at +92 340 599 9665 for the current scholarship policy.',
  'cta.deadline': 'LAST ADMISSION DATE: DECEMBER 15',
  'intake.spring': 'Admission Opening January · Last Date to Apply End of February · Classes Start March',
  'intake.fall': 'Admission Opening July · Last Date to Apply End of August · Classes Start September',
  'footer.credit': 'Designed & developed by Muhammad Whiz',
}

export type ContentMap = Record<string, string>

// Read all site content with defaults merged (db values win).
export async function getSiteContent(): Promise<ContentMap> {
  const map: ContentMap = { ...CONTENT_DEFAULTS }
  try {
    const { db } = await import('@/lib/db')
    const rows = await db.siteContent.findMany()
    for (const row of rows) map[row.key] = row.value
  } catch {
    // db unavailable: defaults still render the site honestly
  }
  return map
}

export function parseList(value: string | undefined, fallback: string[]): string[] {
  if (!value) return fallback
  const items = value
    .split(/\s*·\s*|\s*\|\s*/)
    .map((s) => s.trim())
    .filter(Boolean)
  return items.length ? items : fallback
}

export const SITE = {
  name: 'Pine Hills INAHS',
  fullName: 'Pine Hills Institute of Nursing & Allied Health Sciences',
  tagline: 'Where Compassion Meets Excellence.',
  location: 'Abbottabad · Pakistan',
  est: 'Est. 2021 · KMU Affiliated',
  url: 'https://pinehills-edu-pk-com.vercel.app',
}

export const ACCREDITATIONS = [
  'KMU Affiliated',
  'PNC Registered',
  'PHC Recognized',
  'HERA KP',
  'DHQ Teaching Hospital',
  'IDC Clinical Partner',
  'SKMCH & RC',
]

export const PARTNERS = [
  { abbr: 'KMU', name: 'Khyber Medical University', role: 'Degree-Affiliating University', logo: '/real-assets/partners/kmu-logo.png', link: 'https://kmu.edu.pk/' },
  { abbr: 'PN&MC', name: 'Pakistan Nursing & Midwifery Council', role: 'Regulatory Council', logo: '/real-assets/partners/pnc-logo.png', link: 'https://pnmc.gov.pk/' },
  { abbr: 'PHC', name: 'Pakistan Nursing Council', role: 'Recognized by', logo: '/real-assets/partners/phc-logo.png', link: 'https://pnmc.gov.pk/' },
  { abbr: 'HERA', name: 'Healthcare Regulation Authority KP', role: 'Regulatory Authority', logo: '/real-assets/partners/hera-logo.png', link: 'https://herakp.gov.pk/' },
  { abbr: 'AHPC', name: 'Allied Health Professional Council', role: 'Regulatory Council', logo: '/real-assets/partners/ahpc-logo.png', link: 'https://www.ahpc.org.pk/' },
  { abbr: 'HEC', name: 'Higher Education Commission', role: 'Recognized by', logo: '/real-assets/partners/hec-logo.png', link: 'https://eservices.hec.gov.pk/' },
]

export const HOSPITALS = [
  { name: 'Ayub Medical Complex', role: 'Tertiary-care teaching hospital', logo: null },
  { name: 'DHQ Hospital Abbottabad', role: 'District Headquarters Hospital', logo: '/real-assets/partners/dhq-logo.png' },
  { name: 'Islamic Dental College Hospital', role: 'Dental teaching hospital', logo: '/real-assets/partners/idc-logo.png' },
]

export const VALUES = [
  { title: 'Compassion First', body: 'Every lesson is anchored in empathy. We train professionals who treat people, not just conditions.' },
  { title: 'Clinical Excellence', body: 'Rigorous skill standards, honest assessment, and real hospital exposure from the earliest semesters.' },
  { title: 'Integrity & Ethics', body: 'Professional ethics and discipline are taught, modeled, and expected. In class and on the ward.' },
  { title: 'Community Impact', body: 'From Abbottabad to all of KPK, our graduates carry healthcare where it is needed most.' },
]

export const WHY_PINE_HILLS = [
  { title: 'KMU Affiliated & Recognized', body: 'Officially affiliated with Khyber Medical University, ensuring credibility, recognition, and career opportunities for our graduates.' },
  { title: 'Experienced Faculty', body: 'A team of qualified, dedicated professors and instructors providing personalized attention and mentorship to every student.' },
  { title: 'Hands-on Clinical Training', body: 'Strong hospital affiliations with Ayub Medical Complex, DHQ, and IDC give students real exposure in live healthcare settings.' },
  { title: 'Modern Campus & Facilities', body: 'State-of-the-art skill labs, digital classrooms, e-library resources, and hostels create an ideal learning environment.' },
  { title: 'Proven Student Success', body: 'Our graduates consistently achieve top results across KPK. Proof of the quality of education we deliver.' },
]

export const CLINICAL_STAGES = [
  { stage: 'Sem 1-2', title: 'Foundations', place: 'Simulation Lab', body: 'Anatomy, fundamentals and skill drills in the simulation lab before any real ward.' },
  { stage: 'Sem 3-4', title: 'Supervised Ward Observation', place: 'AMC', body: 'First supervised contact with live wards at Ayub Medical Complex.' },
  { stage: 'Sem 5-6', title: 'Rotations', place: 'OT · Emergency · DHQ', body: 'Rotations through operating theatres, emergency and DHQ Teaching Hospital.' },
  { stage: 'Sem 7-8', title: 'Independent Practice', place: 'Specialty · IDC', body: 'Independent practice with specialty exposure at IDC and partner hospitals.' },
]

export const HISTORY = [
  { year: '1980s', title: 'Four decades in education', body: 'Mr. Mushtaq Ahmed Ghani begins a career in education that will span more than forty years, building the philosophy, discipline and community trust that Pine Hills is founded upon.' },
  { year: '2021', title: 'Pine Hills INAHS is established', body: 'Pine Hills Institute of Nursing & Allied Health Sciences opens in Abbottabad with a vision to bridge the gap between theory and compassionate clinical practice.' },
  { year: 'Affiliation', title: 'Khyber Medical University', body: 'The institute becomes affiliated with KMU Peshawar. Degrees, examinations and academic standards anchored in the public-sector medical university of Khyber Pakhtunkhwa.' },
  { year: 'Growth', title: 'Two faculties, eight programmes', body: 'Nursing and Allied Health Sciences grow into full faculties, from the flagship BS Nursing to Radiology, Anesthesia and Surgical technology, with clinical training at Ayub Medical Complex, DHQ and IDC.' },
  { year: 'Today', title: 'A tradition of ceremony & service', body: 'The capping ceremony and Nightingale Pledge now mark the beginning of every cohort journey, before families, faculty and clinical partners.' },
]

export const FACILITIES = [
  {
    title: 'Hostel Facilities',
    tagline: 'A safe, comfortable, and supportive second home for students who live away from home.',
    points: ['Separate hostels for boys and girls', '24/7 security and supervision', 'Clean and hygienic dining facilities', 'Wi-Fi access and study areas', 'Common rooms for recreation'],
    image: '/real-assets/campus-inhas.jpg',
  },
  {
    title: 'Library & e-Library',
    tagline: 'The hub of knowledge on campus, built for deep focus.',
    points: ['Wide collection of textbooks & research material', 'Digital resources and e-journals', 'Spacious, quiet reading halls', 'Extended hours during exam seasons'],
    image: '/real-assets/campus-library.jpg',
  },
  {
    title: 'Labs & Practical Training',
    tagline: 'Hands-on learning through modern labs and skill facilities.',
    points: ['Fully equipped science, computer & medical labs', 'Practical sessions reinforcing theory', 'Guidance from expert lab instructors', 'Emphasis on safety and best practice'],
    image: '/real-assets/campus-lab.jpg',
  },
  {
    title: 'Campus Environment',
    tagline: 'Green, peaceful surroundings designed for healthy student life.',
    points: ['Sports and extracurricular activities', 'Counseling and academic guidance', 'Events, seminars, and workshops', 'Professional dress code culture'],
    image: '/real-assets/campus-sports.jpg',
  },
]

export const CAMPUS_IDENTITY = [
  { title: 'Dress Code', body: 'Prescribed uniform during academic hours · Lab coats mandatory in labs & clinicals · Formal attire for events & presentations.' },
  { title: 'Sports & Societies', body: 'Cricket, football, badminton, literary and health-awareness societies keep campus energy high all year.' },
  { title: 'Green & Peaceful', body: 'Kalapul calm surroundings give students a healthy atmosphere to think, read, and breathe.' },
  { title: 'Support Services', body: 'Counseling, academic guidance, and mentoring are available to every student. No one navigates alone.' },
  { title: 'Events & Seminars', body: 'Workshops, guest lectures, and health camps connect classroom theory to the community it serves.' },
]
