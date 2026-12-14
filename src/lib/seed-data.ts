// All default content is scraped from https://pinehills.edu.pk (2026-12-14).
// 100 percent real institutional data. The admin CMS can override any of it.

export const seedPrograms = [
  {
    slug: 'bs-nursing-generic',
    title: 'BS Nursing (Generic)',
    department: 'Nursing',
    level: 'Bachelor',
    duration: '4 Years · 8 Semesters',
    eligibility: 'F.Sc (Pre-Medical) with at least 50% marks',
    ageLimit: '17 - 35 years',
    intakes: 'Spring & Fall',
    feeTotal: 1204000,
    feeNote: 'Grand total · 8 semesters',
    description:
      'The flagship four-year generic degree that builds compassionate, clinically fluent nurses ready for leadership in modern healthcare.',
    careers:
      'Staff Nurse: tertiary care hospitals\nClinical Nurse Specialist\nNurse Educator\nCommunity Health Nurse\nInternational practice with KMU-recognized credentials',
    image: '/real-assets/programs/bs-nursing.jpg',
    order: 1,
  },
  {
    slug: 'post-rn-bsn',
    title: 'Post RN BSN',
    department: 'Nursing',
    level: 'Post-Basic',
    duration: '2 Years · 4 Semesters',
    eligibility: 'Diploma in General Nursing · 1 year experience after midwifery / specialization · valid PNC registration',
    ageLimit: null,
    intakes: 'Spring & Fall',
    feeTotal: 319000,
    feeNote: 'Grand total · 4 semesters',
    description:
      'A bridge program for registered nurses to elevate practice, leadership, and evidence-based care to the baccalaureate standard.',
    careers:
      'Senior Staff Nurse\nNursing Supervisor\nWard Incharge\nClinical Educator\nPublic Health Nursing',
    image: '/real-assets/programs/post-rn-bsn.jpg',
    order: 2,
  },
  {
    slug: 'bs-radiology-technology',
    title: 'BS Radiology Technology',
    department: 'Allied Health Sciences',
    level: 'Bachelor',
    duration: '4 Years · 8 Semesters',
    eligibility: 'F.Sc (Pre-Medical) with minimum 50% marks',
    ageLimit: '17 - 35 years',
    intakes: 'Spring & Fall',
    feeTotal: 565000,
    feeNote: 'Grand total · 8 semesters',
    description:
      'Train behind the imaging screen: X-ray, ultrasound and modern diagnostic workflows under radiologists at tertiary teaching hospitals.',
    careers:
      'Radiographer at diagnostic imaging departments\nCT / MRI technologist trainee\nImaging department assistant\nRadiology lab instructor',
    image: '/real-assets/programs/bs-radiology.jpg',
    order: 3,
  },
  {
    slug: 'bs-anesthesia-technology',
    title: 'BS Anesthesia Technology',
    department: 'Allied Health Sciences',
    level: 'Bachelor',
    duration: '4 Years · 8 Semesters',
    eligibility: 'F.Sc (Pre-Medical) with minimum 50% marks',
    ageLimit: '17 - 35 years',
    intakes: 'Spring & Fall',
    feeTotal: 565000,
    feeNote: 'Grand total · 8 semesters',
    description:
      'Learn the operating theatre from the inside: anesthesia equipment, monitoring and peri-operative support alongside surgical teams.',
    careers:
      'Anesthesia technologist in OT teams\nSurgical assistant pathways\nICU / recovery room support\nOperation theatre management',
    image: '/real-assets/programs/bs-anesthesia.jpg',
    order: 4,
  },
  {
    slug: 'bs-surgical-technology',
    title: 'BS Surgical Technology',
    department: 'Allied Health Sciences',
    level: 'Bachelor',
    duration: '4 Years · 8 Semesters',
    eligibility: 'F.Sc (Pre-Medical) with minimum 50% marks',
    ageLimit: '17 - 35 years',
    intakes: 'Spring & Fall',
    feeTotal: 565000,
    feeNote: 'Grand total · 8 semesters',
    description:
      'Master sterile technique, instrumentation and the choreography of the operating room with rotations across live surgical suites.',
    careers:
      'Surgical technologist in operating theatres\nInstrumentation and CSSD roles\nOT sterile supply management\nSurgical ward practice',
    image: '/real-assets/programs/bs-surgical.jpg',
    order: 5,
  },
  {
    slug: 'b-pharmacy-category-b',
    title: 'B-Pharmacy (Category B)',
    department: 'Diplomas',
    level: 'Diploma',
    duration: '2 Years',
    eligibility: 'F.Sc (Pre-Medical) with minimum 50% marks',
    ageLimit: '17 - 35 years',
    intakes: 'Spring & Fall',
    feeTotal: 140000,
    feeNote: 'Admission Rs 20,000 · Tuition Rs 60,000 per year · Examination at actual Pharmacy Council notified fee',
    description:
      'A two-year Category B pharmacy diploma covering dispensing, drug storage and community pharmacy practice under Pharmacy Council standards.',
    careers: 'Community pharmacy dispensing\nWholesale drug trade roles\nHospital pharmacy support',
    image: '/real-assets/programs/b-pharmacy.jpg',
    order: 6,
  },
  {
    slug: 'cna',
    title: 'Certified Nursing Assistant (CNA)',
    department: 'Diplomas',
    level: 'Diploma',
    duration: '1 Year (monthly fee plan)',
    eligibility: 'Matric with Science',
    ageLimit: '15 - 30 years',
    intakes: 'Announced by Nursing Board',
    feeTotal: null,
    feeNote: 'Admission Rs 20,000 · Monthly tuition Rs 6,000 · Examination and registration at actual Nursing Board / PNC notified fee',
    description:
      'The fastest clinical entry point: bedside assistance, vital signs, patient comfort and ward support under registered nurse supervision.',
    careers: 'Nursing assistant in hospitals and clinics\nElderly and home care support\nBridge toward later nursing diplomas',
    image: '/real-assets/programs/bs-nursing.jpg',
    order: 7,
  },
  {
    slug: 'lhv',
    title: 'Lady Health Visitor (LHV)',
    department: 'Diplomas',
    level: 'Diploma',
    duration: '1 Year (monthly fee plan)',
    eligibility: 'Matric with Science (Biology preferred) · Female candidates only',
    ageLimit: null,
    intakes: 'Announced by Nursing Board',
    feeTotal: null,
    feeNote: 'Admission Rs 20,000 · Monthly tuition Rs 6,000 · Examination and registration at actual Nursing Board / PNC notified fee',
    description:
      'Community and maternal-child health training that carries care into homes, BHUs and outreach programs across the district.',
    careers: 'Lady Health Visitor in public health programs\nMaternal and child health outreach\nBHU and community clinic roles',
    image: '/real-assets/programs/post-rn-bsn.jpg',
    order: 8,
  },
]

export const seedLeaders = [
  {
    name: 'Mr. Mushtaq Ahmed Ghani',
    role: 'FOUNDER',
    title: '40+ years in education',
    department: 'Leadership',
    bio: 'Throughout my 40 years in this noble profession, I have learned that true education goes beyond classrooms. It nurtures character, compassion, and commitment. The establishment of this college is a reflection of my lifelong dream to create an institution that not only imparts knowledge but also instills professional ethics, discipline, and a deep sense of responsibility toward humanity.',
    photo: '/real-assets/leader-mushtaq-ghani.jpg',
    initials: 'MG',
    isLeader: true,
    order: 1,
  },
  {
    name: 'Mrs. Farzana Mushtaq',
    role: 'CHIEF EXECUTIVE OFFICER',
    title: '36 years in education',
    department: 'Leadership',
    bio: 'My vision has always been to create a platform where knowledge, skill, and compassion come together to prepare future leaders in healthcare. Our goal is to ensure that our students not only achieve academic success but also embody the values of empathy, integrity, and service.',
    photo: '/real-assets/leader-farzana-mushtaq.jpg',
    initials: 'FM',
    isLeader: true,
    order: 2,
  },
  {
    name: 'Mr. Harmain Ghani',
    role: 'EXECUTIVE DIRECTOR',
    title: 'Healthcare education leadership',
    department: 'Leadership',
    bio: 'Our vision is to provide an education that blends knowledge, skill, and compassion to prepare healthcare professionals who can serve humanity with dedication and integrity. We believe that every student has the ability to make a meaningful difference in the lives of others.',
    photo: '/real-assets/leader-harmain-ghani-v4.jpg',
    initials: 'HG',
    isLeader: true,
    order: 3,
  },
]

export const seedBoard = [
  { name: 'Mr. Mushtaq Ahmed Ghani (Chief Executive)', role: 'Chairman', order: 1 },
  { name: 'Chairman, HERA KP', role: 'Member', order: 2 },
  { name: 'Registrar, Khyber Medical University', role: 'Member', order: 3 },
  { name: 'Dr. Kiran Ghani (Managing Director)', role: 'Member', order: 4 },
  { name: 'Dr. Wassef (Neurosurgeon, Jinnah Hospital Abbottabad)', role: 'Member', order: 5 },
  { name: 'Dr. Shaheena Jamil (CEO, Frontier Hospital Abbottabad)', role: 'Member', order: 6 },
  { name: 'Dr. Faisal Khanzada (DHO, Mansehra)', role: 'Member', order: 7 },
]

export const seedNews = [
  {
    slug: 'capping-nightingale-pledge-ceremony',
    title: 'Capping & Nightingale Pledge Ceremony',
    category: 'Campus Life',
    excerpt:
      'White caps, lit lamps and trembling hands raised in oath. Our junior nurses took the Nightingale Pledge before faculty, families and clinical partners, formally beginning their life of service.',
    body:
      'White caps, lit lamps and trembling hands raised in oath. Our junior nurses took the Nightingale Pledge before faculty, families and clinical partners, formally beginning their life of service.\n\nThe ceremony is now a tradition that marks the beginning of every cohort\'s journey at Pine Hills INAHS. White uniform, white cap and the lamp of the Lady with the Lamp: the symbols date back to Florence Nightingale herself, and they carry the same meaning today as they did a century and a half ago.\n\nFamilies watched from the front rows as students recited the pledge. Clinical partners from Ayub Medical Complex, DHQ Hospital Abbottabad and Islamic Dental College Hospital looked on, because these are the wards where the oath will be tested, shift after shift.\n\nFor the faculty, the capping is a promise check: the beginning of a career measured not in marks alone, but in the safety and dignity of every patient these students will one day serve.',
    image: '/real-assets/event-1.webp',
    date: '2025-09-02',
  },
  {
    slug: 'clinical-orientation-ayub-teaching-hospital',
    title: 'Clinical Orientation at Ayub Teaching Hospital',
    category: 'Clinical Education',
    excerpt:
      'New allied health cohorts walked the corridors of Ayub Teaching Hospital MTI: radiology, operating theatres, emergency and wards. They were guided by clinical preceptors ahead of their first rotations.',
    body:
      'New allied health cohorts walked the corridors of Ayub Teaching Hospital MTI: radiology, operating theatres, emergency and wards. They were guided by clinical preceptors ahead of their first rotations.\n\nThe orientation covered infection control, patient identification, documentation and the professional dress code that governs every clinical rotation. Students saw the imaging suites, the anesthesia workstations and the surgical instrument cycles they will be responsible for as technologists.\n\nPine Hills students rotate through live wards, operating theatres, labs and emergency departments across Ayub Medical Complex, DHQ Teaching Hospital and Islamic Dental College Hospital, developing professional confidence long before graduation.',
    image: '/real-assets/clinical-1.webp',
    date: '2025-09-02',
  },
  {
    slug: 'modern-technology-in-healthcare-education',
    title: 'The Role of Modern Technology in Healthcare Education',
    category: 'Education',
    excerpt:
      'Healthcare education has changed dramatically over the last two decades. Simulation labs, digital classrooms, and e-learning are redefining how nurses and allied health professionals are trained at Pine Hills.',
    body:
      'Healthcare education has changed dramatically over the last two decades. Simulation labs, digital classrooms, and e-learning are redefining how nurses and allied health professionals are trained at Pine Hills.\n\nOn campus, the simulation and skill labs let students practice injections, catheterization, dressing and emergency response on manikins before touching a real patient. The anatomy and computer labs support the science foundation, and the e-library carries e-journals and digital resources for coursework and research.\n\nTechnology does not replace the ward. It prepares students for it. Every simulation session ends with debrief, reflection and the standard: would this be safe with a real patient standing there?',
    image: '/real-assets/campus-lab.jpg',
    date: '2025-08-18',
  },
  {
    slug: 'growing-scope-of-nursing-in-pakistan',
    title: 'The Growing Scope of Nursing in Pakistan and Beyond',
    category: 'Nursing',
    excerpt:
      'Healthcare is the backbone of every nation, and within it, nursing stands as one of the most respected and in-demand professions, at home and across the globe.',
    body:
      'Healthcare is the backbone of every nation, and within it, nursing stands as one of the most respected and in-demand professions, at home and across the globe.\n\nIn Pakistan, KMU-recognized nursing credentials open doors across tertiary hospitals, community health programs and international healthcare systems. Globally, aging populations and nursing shortages have turned qualified nurses into one of the most sought-after professional groups in the world.\n\nAt Pine Hills, the flagship BS Nursing (Generic) and the Post RN BSN bridge program are built for exactly this reality: rigorous academics, real hospital exposure from the earliest semesters, and the professional ethics that make the difference between a worker and a caregiver.',
    image: '/real-assets/nursing-college.jpg',
    date: '2025-07-30',
  },
]

export const seedGallery = [
  { title: 'The Pine Hills Campus', category: 'Campus', image: '/real-assets/campus-inhas.jpg', order: 1 },
  { title: 'Library & e-Library', category: 'Facilities', image: '/real-assets/campus-library.jpg', order: 2 },
  { title: 'Skill & Simulation Labs', category: 'Facilities', image: '/real-assets/campus-lab.jpg', order: 3 },
  { title: 'Sports & Societies', category: 'Student Life', image: '/real-assets/campus-sports.jpg', order: 4 },
  { title: 'Capping Ceremony', category: 'Events', image: '/real-assets/event-1.webp', order: 5 },
  { title: 'Campus Event', category: 'Events', image: '/real-assets/event-3.webp', order: 6 },
  { title: 'Campus Event', category: 'Events', image: '/real-assets/event-5.webp', order: 7 },
  { title: 'Clinical Rotation', category: 'Clinical', image: '/real-assets/clinical-1.webp', order: 8 },
  { title: 'Ward Practice', category: 'Clinical', image: '/real-assets/clinical-2.jpg', order: 9 },
  { title: 'Campus Wide', category: 'Campus', image: '/real-assets/campus-wide.jpg', order: 10 },
  { title: 'Campus Grounds', category: 'Campus', image: '/real-assets/campus-1.webp', order: 11 },
  { title: 'Study Spaces', category: 'Campus', image: '/real-assets/campus-2.webp', order: 12 },
  { title: 'Campus Life', category: 'Student Life', image: '/real-assets/campus-3.webp', order: 13 },
  { title: 'Nursing Practice', category: 'Clinical', image: '/real-assets/nursing-college.jpg', order: 14 },
]

export const seedStats = [
  { label: 'Programs Offered', value: 8, suffix: '+', order: 1 },
  { label: 'Departments', value: 2, suffix: '', order: 2 },
  { label: 'Partner Hospitals', value: 3, suffix: '+', order: 3 },
  { label: 'Years of Leadership', value: 40, suffix: '+', order: 4 },
]

// 22 real, free resources curated by the institute (scraped from /welfare).
export const welfareResources = [
  { name: 'Wikipedia', category: 'Learning & Reference', url: 'https://www.wikipedia.org', description: 'The free encyclopedia in hundreds of languages. A solid first stop for orienting yourself on any topic before diving into primary sources.' },
  { name: 'YouTube', category: 'Learning & Reference', url: 'https://www.youtube.com', description: 'Tutorials, recorded lectures and clinical skill demonstrations. Channels run by educators and hospitals make it one of the most practical study aids students already use daily.' },
  { name: 'Khan Academy', category: 'Learning & Reference', url: 'https://www.khanacademy.org', description: 'Free courses and practice exercises across the sciences, including a dedicated health & medicine section. Short lessons that pair well with coursework revision.' },
  { name: 'OpenStax', category: 'Learning & Reference', url: 'https://openstax.org', description: 'Free, peer-reviewed textbooks from Rice University, including anatomy & physiology titles many nursing programmes align with. Read online or download a PDF at no cost.' },
  { name: 'Google Scholar', category: 'Learning & Reference', url: 'https://scholar.google.com', description: 'Search across scholarly literature, theses, citations and journal articles. The quickest way to check a claim against published research.' },
  { name: 'Coursera', category: 'Learning & Reference', url: 'https://www.coursera.org', description: 'University-taught online courses, many auditable for free. Useful for structured certificates in public health, nutrition and research methods.' },
  { name: 'edX', category: 'Learning & Reference', url: 'https://www.edx.org', description: 'Free online courses from global universities such as Harvard and MIT. Science and healthcare foundations courses suit self-paced study between terms.' },
  { name: 'Anki', category: 'Learning & Reference', url: 'https://apps.ankiweb.net', description: 'Spaced-repetition flashcards: the memorisation system nursing students worldwide use for drug classes, lab values and exam prep. Free on desktop and web.' },
  { name: 'World Health Organization', category: 'Medical & Health', url: 'https://www.who.int', description: 'Global health guidance, fact sheets and disease outbreak news straight from the UN health agency. Authoritative reference for public health assignments.' },
  { name: 'MedlinePlus', category: 'Medical & Health', url: 'https://medlineplus.gov', description: 'Trusted consumer-health information from the US National Library of Medicine. Clear explanations of conditions, drugs, tests and procedures.' },
  { name: 'PubMed', category: 'Medical & Health', url: 'https://pubmed.ncbi.nlm.nih.gov', description: 'The biomedical research database with over 35 million citations from MEDLINE and journals. Essential for evidence-based practice literature reviews.' },
  { name: 'Mayo Clinic', category: 'Medical & Health', url: 'https://www.mayoclinic.org', description: 'Clinical knowledge and patient-facing guides from one of the world\'s leading hospital systems. Well-organised symptom, condition and procedure explainers.' },
  { name: 'CDC', category: 'Medical & Health', url: 'https://www.cdc.gov', description: 'US Centers for Disease Control & Prevention: disease prevention guidance, vaccination schedules and public-health data used as reference worldwide.' },
  { name: 'Nursing Times', category: 'Medical & Health', url: 'https://www.nursingtimes.net', description: 'Nursing practice and professional news from the UK. Practice-focused articles, clinical updates and career perspectives for working nurses.' },
  { name: 'Pakistan Red Crescent', category: 'Pakistan & Humanitarian', url: 'https://prcps.org', description: 'The national humanitarian society: first-aid training, blood donation and volunteer programmes across Pakistan. A natural home for student volunteers.' },
  { name: 'Edhi Foundation', category: 'Pakistan & Humanitarian', url: 'https://edhi.org', description: 'Pakistan\'s largest welfare network: ambulances, shelters, orphanages and burial services, run on public donations since 1951.' },
  { name: 'Indus Hospital & Health Network', category: 'Pakistan & Humanitarian', url: 'https://indushospital.org.pk', description: 'Provides quality healthcare completely free of charge to those who cannot afford it, with hospitals and primary-care sites across Pakistan.' },
  { name: 'Shaukat Khanum Memorial Trust', category: 'Pakistan & Humanitarian', url: 'https://www.shaukatkhanum.org.pk', description: 'Pakistan\'s pioneer institution for free cancer care, founded by Imran Khan in memory of his mother. Oncology nursing placements and research output of note.' },
  { name: 'HEC Digital Library', category: 'Pakistan & Humanitarian', url: 'https://www.digitallibrary.edu.pk', description: 'The Higher Education Commission digital library: e-journals and databases accessible to students and faculty of recognised Pakistani institutions.' },
  { name: 'LinkedIn', category: 'Career & Opportunity', url: 'https://www.linkedin.com', description: 'Professional networking and the largest source of nursing & allied-health job listings. A complete profile is now expected at every interview.' },
  { name: 'UNICEF', category: 'Career & Opportunity', url: 'https://www.unicef.org', description: 'Child welfare, immunisation and health programmes worldwide, plus internships, junior professional and consultancy pathways for graduates.' },
  { name: 'UN Volunteers', category: 'Career & Opportunity', url: 'https://www.unv.org', description: 'Volunteer pathways with the United Nations: on-site and online assignments open to young professionals, including health & community-service roles.' },
]
