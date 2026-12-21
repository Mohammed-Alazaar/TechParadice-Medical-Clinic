/**
 * Demo content for Aster Medical Clinic.
 * In production this would come from a CMS or the clinic's scheduling system.
 */

export const clinic = {
  name: "Aster Medical Clinic",
  shortName: "Aster",
  tagline: "Unhurried care, from people who know your name.",
  phone: "+90 000 000 00 00",
  phoneHref: "tel:+900000000000",
  emergencyPhone: "112",
  whatsapp: "+90 000 000 00 01",
  email: "hello@asterclinic.example",
  address: {
    // Placeholder location: no real street address for this demo clinic.
    street: "",
    district: "Çankaya",
    city: "Ankara",
    postal: "",
    country: "Türkiye",
  },
  hours: [
    { day: "Monday – Friday", time: "08:00 – 20:00" },
    { day: "Saturday", time: "09:00 – 17:00" },
    { day: "Sunday", time: "Urgent care only, 10:00 – 16:00" },
  ],
  founded: 2009,
  social: {
    instagram: "https://instagram.com",
    linkedin: "https://linkedin.com",
    x: "https://x.com",
  },
};

export type IconName =
  | "stethoscope"
  | "heart-pulse"
  | "baby"
  | "bone"
  | "brain"
  | "eye"
  | "smile"
  | "venus"
  | "flask"
  | "scan"
  | "syringe"
  | "sparkles"
  | "ear"
  | "video";

export type Service = {
  slug: string;
  name: string;
  icon: IconName;
  summary: string;
  description: string;
  treatments: string[];
  whatToExpect: { title: string; body: string }[];
  duration: string;
  priceFrom: number;
};

export const services: Service[] = [
  {
    slug: "family-medicine",
    name: "Family Medicine",
    icon: "stethoscope",
    summary: "Your first stop for check-ups, ongoing conditions and everyday illness, for every age.",
    description:
      "Our family physicians look after the whole picture. They manage long-term conditions like diabetes and hypertension, run annual health checks, and coordinate with our specialists so you never have to repeat your story twice.",
    treatments: ["Annual health checks", "Chronic disease management", "Vaccinations", "Minor procedures", "Travel medicine", "Sick notes and referrals"],
    whatToExpect: [
      { title: "A real conversation", body: "Appointments are 25 minutes by default, so there is time to talk." },
      { title: "One record", body: "Your notes, results and prescriptions live in one place you can see in the patient portal." },
      { title: "A clear plan", body: "You leave with written next steps, not just a prescription." },
    ],
    duration: "25 min",
    priceFrom: 1200,
  },
  {
    slug: "cardiology",
    name: "Cardiology",
    icon: "heart-pulse",
    summary: "Heart screening, ECG, echocardiography and long-term cardiac care.",
    description:
      "Our cardiology team diagnoses and treats heart and circulation conditions, from palpitations and high blood pressure to heart failure follow-up. Most tests are done on site, the same day.",
    treatments: ["ECG and Holter monitoring", "Echocardiography", "Exercise stress testing", "Blood pressure clinics", "Cholesterol management", "Post-event rehabilitation"],
    whatToExpect: [
      { title: "Same-day testing", body: "ECG and echo are usually done during your first visit." },
      { title: "Risk scoring", body: "We calculate your 10-year cardiovascular risk and explain what moves it." },
      { title: "Shared follow-up", body: "Your family doctor receives a summary the same day." },
    ],
    duration: "40 min",
    priceFrom: 2400,
  },
  {
    slug: "pediatrics",
    name: "Pediatrics",
    icon: "baby",
    summary: "Gentle care for newborns, children and teenagers, with a play-friendly waiting area.",
    description:
      "From the first newborn check to teenage sports physicals, our pediatricians track growth and development, keep vaccinations on schedule and help parents feel confident.",
    treatments: ["Newborn and well-baby checks", "Childhood vaccinations", "Growth and development tracking", "Allergy and asthma care", "School and sports physicals", "Adolescent health"],
    whatToExpect: [
      { title: "Child-first rooms", body: "Calm, colourful rooms and staff trained to make visits easy." },
      { title: "Parent guidance", body: "Written notes on feeding, sleep and milestones after each visit." },
      { title: "Vaccine reminders", body: "We send reminders before each scheduled vaccine." },
    ],
    duration: "30 min",
    priceFrom: 1400,
  },
  {
    slug: "orthopedics",
    name: "Orthopedics & Sports",
    icon: "bone",
    summary: "Joint, bone and sports injury care, with on-site imaging and physiotherapy.",
    description:
      "Whether it is a running injury or long-standing back pain, our orthopedic team combines diagnosis, imaging and physiotherapy under one roof to get you moving again.",
    treatments: ["Sports injury assessment", "Joint injections", "Back and neck pain", "Fracture follow-up", "Physiotherapy programs", "Pre- and post-surgery care"],
    whatToExpect: [
      { title: "Movement assessment", body: "We watch how you move, not just where it hurts." },
      { title: "Imaging on site", body: "X-ray and ultrasound are available in the same building." },
      { title: "A recovery plan", body: "A staged exercise program you can follow at home." },
    ],
    duration: "35 min",
    priceFrom: 2000,
  },
  {
    slug: "neurology",
    name: "Neurology",
    icon: "brain",
    summary: "Assessment and treatment for headaches, migraines, sleep and nerve conditions.",
    description:
      "Our neurologists investigate and manage conditions of the brain and nervous system, including migraine, epilepsy, neuropathy and memory concerns.",
    treatments: ["Migraine and headache clinic", "EEG and EMG", "Epilepsy management", "Memory assessment", "Neuropathy care", "Sleep disorder referral"],
    whatToExpect: [
      { title: "Detailed history", body: "We ask about patterns and triggers before any test." },
      { title: "Targeted tests", body: "Only the tests that will change your treatment." },
      { title: "Long-term support", body: "Regular reviews to adjust treatment as you go." },
    ],
    duration: "45 min",
    priceFrom: 2600,
  },
  {
    slug: "dermatology",
    name: "Dermatology",
    icon: "sparkles",
    summary: "Medical skin care for acne, eczema, psoriasis and mole checks.",
    description:
      "Our dermatologists treat skin, hair and nail conditions and run full-body mole mapping to catch skin cancer early.",
    treatments: ["Mole mapping and skin cancer checks", "Acne treatment", "Eczema and psoriasis", "Hair loss assessment", "Minor skin surgery", "Cryotherapy"],
    whatToExpect: [
      { title: "Dermatoscope exam", body: "Close inspection of any spot that concerns you." },
      { title: "Photo tracking", body: "Images stored securely to compare at your next check." },
      { title: "Clear options", body: "We explain medical and procedural options side by side." },
    ],
    duration: "30 min",
    priceFrom: 1800,
  },
  {
    slug: "womens-health",
    name: "Women's Health",
    icon: "venus",
    summary: "Gynecology, prenatal care, fertility guidance and menopause support.",
    description:
      "A dedicated women's health team offering routine gynecology, pregnancy care, contraception advice and menopause support in a private, respectful setting.",
    treatments: ["Routine gynecological exams", "Prenatal care", "Ultrasound", "Contraception counselling", "Fertility assessment", "Menopause clinic"],
    whatToExpect: [
      { title: "Your choice of doctor", body: "Request a female physician at booking." },
      { title: "Privacy first", body: "Private consultation rooms and discreet check-in." },
      { title: "Continuity", body: "See the same doctor throughout your pregnancy." },
    ],
    duration: "30 min",
    priceFrom: 1800,
  },
  {
    slug: "dental",
    name: "Dental Care",
    icon: "smile",
    summary: "Check-ups, hygiene, fillings and cosmetic dentistry for the whole family.",
    description:
      "Our dental suite offers preventive and restorative care, from six-monthly check-ups and cleaning to crowns, whitening and clear aligners.",
    treatments: ["Check-ups and cleaning", "Fillings", "Root canal treatment", "Crowns and bridges", "Whitening", "Clear aligners"],
    whatToExpect: [
      { title: "Digital X-rays", body: "Lower radiation and results on screen in seconds." },
      { title: "Costed plans", body: "A written treatment plan with prices before any work starts." },
      { title: "Comfort options", body: "Numbing gel, music and breaks whenever you need them." },
    ],
    duration: "45 min",
    priceFrom: 1500,
  },
  {
    slug: "ophthalmology",
    name: "Eye Care",
    icon: "eye",
    summary: "Vision tests, glaucoma screening and diabetic eye checks.",
    description:
      "Comprehensive eye examinations for all ages, plus screening and management for glaucoma, cataract and diabetic retinopathy.",
    treatments: ["Comprehensive eye exams", "Glaucoma screening", "Diabetic retinopathy checks", "Dry eye clinic", "Children's vision", "Cataract assessment"],
    whatToExpect: [
      { title: "Full exam", body: "Vision, eye pressure and retina checked in one visit." },
      { title: "Retinal imaging", body: "High-resolution images saved to your record." },
      { title: "Driving advice", body: "Pupil-dilating drops may blur vision for a few hours." },
    ],
    duration: "40 min",
    priceFrom: 1600,
  },
  {
    slug: "ent",
    name: "Ear, Nose & Throat",
    icon: "ear",
    summary: "Hearing, sinus, allergy and throat problems, assessed and treated.",
    description:
      "Our ENT specialists treat chronic sinusitis, hearing loss, tonsil problems, voice issues and dizziness, with endoscopy and hearing tests on site.",
    treatments: ["Hearing tests", "Sinus and allergy care", "Nasal endoscopy", "Tonsil and adenoid assessment", "Vertigo clinic", "Ear wax removal"],
    whatToExpect: [
      { title: "Quick diagnosis", body: "Camera examination during the consultation." },
      { title: "Hearing booth", body: "Audiometry in a sound-proof room." },
      { title: "Non-surgical first", body: "We try medical treatment before recommending surgery." },
    ],
    duration: "30 min",
    priceFrom: 1700,
  },
  {
    slug: "laboratory",
    name: "Laboratory & Diagnostics",
    icon: "flask",
    summary: "Blood tests, imaging and health panels with results in your portal.",
    description:
      "Our in-house laboratory runs most routine tests the same day. Results appear in your patient portal with plain-language explanations from your doctor.",
    treatments: ["Blood and urine tests", "Health check panels", "X-ray", "Ultrasound", "Allergy testing", "Home sample collection"],
    whatToExpect: [
      { title: "Walk-in samples", body: "No appointment needed for blood draws from 07:30." },
      { title: "Fast results", body: "Most results in your portal within 24 hours." },
      { title: "Explained, not just sent", body: "Your doctor adds a note to every result." },
    ],
    duration: "15 min",
    priceFrom: 450,
  },
  {
    slug: "telehealth",
    name: "Telehealth",
    icon: "video",
    summary: "Secure video consultations for follow-ups, results and minor illness.",
    description:
      "See a doctor from home over an encrypted video call. Ideal for follow-ups, reviewing results, prescription renewals and minor illnesses.",
    treatments: ["Follow-up consultations", "Results review", "Prescription renewals", "Minor illness", "Mental health check-ins", "Second opinions"],
    whatToExpect: [
      { title: "No app to install", body: "Join from your browser with one secure link." },
      { title: "Encrypted end to end", body: "Calls are never recorded without your consent." },
      { title: "E-prescriptions", body: "Prescriptions are sent straight to your pharmacy." },
    ],
    duration: "20 min",
    priceFrom: 900,
  },
];

export type Doctor = {
  slug: string;
  name: string;
  title: string;
  specialty: string;
  serviceSlug: string;
  initials: string;
  tone: "teal" | "sand" | "ink" | "coral" | "amber";
  years: number;
  languages: string[];
  education: string[];
  bio: string;
  focus: string[];
  availability: string[];
  rating: number;
  reviews: number;
};

export const doctors: Doctor[] = [
  {
    slug: "elif-arslan",
    name: "Dr. Elif Arslan",
    title: "Medical Director, Family Physician",
    specialty: "Family Medicine",
    serviceSlug: "family-medicine",
    initials: "EA",
    tone: "teal",
    years: 18,
    languages: ["Turkish", "English", "German"],
    education: ["MD, Hacettepe University", "Residency in Family Medicine, Ankara University", "Fellowship, Preventive Medicine, Charité Berlin"],
    bio: "Dr. Arslan founded Aster with one idea: that patients deserve time. She leads our family medicine team and has a special interest in preventive care and diabetes.",
    focus: ["Preventive medicine", "Diabetes", "Women's primary care"],
    availability: ["Mon", "Tue", "Thu", "Fri"],
    rating: 4.9,
    reviews: 412,
  },
  {
    slug: "murat-demir",
    name: "Dr. Murat Demir",
    title: "Consultant Cardiologist",
    specialty: "Cardiology",
    serviceSlug: "cardiology",
    initials: "MD",
    tone: "ink",
    years: 21,
    languages: ["Turkish", "English"],
    education: ["MD, Gazi University", "Cardiology Residency, Başkent University", "Fellowship, Echocardiography, Cleveland"],
    bio: "Dr. Demir specialises in non-invasive cardiology and heart failure. He believes most heart disease is preventable and spends time explaining risk in plain terms.",
    focus: ["Heart failure", "Echocardiography", "Hypertension"],
    availability: ["Mon", "Wed", "Fri"],
    rating: 4.8,
    reviews: 287,
  },
  {
    slug: "zeynep-kaya",
    name: "Dr. Zeynep Kaya",
    title: "Pediatrician",
    specialty: "Pediatrics",
    serviceSlug: "pediatrics",
    initials: "ZK",
    tone: "amber",
    years: 12,
    languages: ["Turkish", "English", "Arabic"],
    education: ["MD, Ankara University", "Pediatrics Residency, Hacettepe Children's Hospital"],
    bio: "Dr. Kaya has a calm way with children and a practical way with parents. Her interests include childhood asthma, allergies and early development.",
    focus: ["Asthma and allergy", "Newborn care", "Development"],
    availability: ["Tue", "Wed", "Thu", "Sat"],
    rating: 5.0,
    reviews: 356,
  },
  {
    slug: "can-yilmaz",
    name: "Dr. Can Yılmaz",
    title: "Orthopedic & Sports Surgeon",
    specialty: "Orthopedics & Sports",
    serviceSlug: "orthopedics",
    initials: "CY",
    tone: "sand",
    years: 15,
    languages: ["Turkish", "English"],
    education: ["MD, Ege University", "Orthopedics Residency, Istanbul University", "Sports Medicine Fellowship, Barcelona"],
    bio: "A former national-level swimmer, Dr. Yılmaz treats athletes and weekend runners alike. He focuses on knee and shoulder injuries and non-surgical recovery.",
    focus: ["Knee and shoulder", "Sports injuries", "Joint injections"],
    availability: ["Mon", "Tue", "Thu"],
    rating: 4.9,
    reviews: 198,
  },
  {
    slug: "selin-ozturk",
    name: "Dr. Selin Öztürk",
    title: "Neurologist",
    specialty: "Neurology",
    serviceSlug: "neurology",
    initials: "SÖ",
    tone: "coral",
    years: 11,
    languages: ["Turkish", "English", "French"],
    education: ["MD, Hacettepe University", "Neurology Residency, Gazi University"],
    bio: "Dr. Öztürk runs our migraine clinic and has published research on headache triggers. She is known for thorough, patient-led consultations.",
    focus: ["Migraine", "Epilepsy", "Neuropathy"],
    availability: ["Wed", "Thu", "Fri"],
    rating: 4.9,
    reviews: 164,
  },
  {
    slug: "ayse-celik",
    name: "Dr. Ayşe Çelik",
    title: "Obstetrician & Gynecologist",
    specialty: "Women's Health",
    serviceSlug: "womens-health",
    initials: "AÇ",
    tone: "teal",
    years: 16,
    languages: ["Turkish", "English"],
    education: ["MD, Ankara University", "OB/GYN Residency, Zekai Tahir Burak Hospital"],
    bio: "Dr. Çelik has supported thousands of families through pregnancy. She also leads our menopause clinic and is a strong advocate for evidence-based women's health.",
    focus: ["Prenatal care", "Menopause", "Fertility"],
    availability: ["Mon", "Wed", "Thu", "Sat"],
    rating: 4.9,
    reviews: 301,
  },
  {
    slug: "emre-sahin",
    name: "Dr. Emre Şahin",
    title: "Dentist, Restorative & Cosmetic",
    specialty: "Dental Care",
    serviceSlug: "dental",
    initials: "EŞ",
    tone: "ink",
    years: 9,
    languages: ["Turkish", "English", "Russian"],
    education: ["DDS, Hacettepe Faculty of Dentistry", "Certificate in Aesthetic Dentistry, Vienna"],
    bio: "Dr. Şahin combines careful restorative work with a light touch. Nervous patients often tell us he is the reason they came back.",
    focus: ["Aligners", "Crowns", "Anxious patients"],
    availability: ["Mon", "Tue", "Wed", "Fri", "Sat"],
    rating: 5.0,
    reviews: 245,
  },
  {
    slug: "deniz-aydin",
    name: "Dr. Deniz Aydın",
    title: "Dermatologist",
    specialty: "Dermatology",
    serviceSlug: "dermatology",
    initials: "DA",
    tone: "amber",
    years: 10,
    languages: ["Turkish", "English"],
    education: ["MD, Gazi University", "Dermatology Residency, Ankara City Hospital"],
    bio: "Dr. Aydın focuses on medical dermatology and skin cancer screening, and runs our digital mole-mapping program.",
    focus: ["Mole mapping", "Acne", "Psoriasis"],
    availability: ["Tue", "Thu", "Fri"],
    rating: 4.8,
    reviews: 176,
  },
];

export const testimonials = [
  {
    quote: "I've never had a doctor sit with me for this long. Dr. Arslan explained my blood results line by line and I finally understood what to change.",
    name: "Gizem T.",
    detail: "Family Medicine patient",
  },
  {
    quote: "Booked online at 9pm, saw Dr. Kaya the next morning. My son actually asked when he can go back.",
    name: "Kerem A.",
    detail: "Parent, Pediatrics",
  },
  {
    quote: "Echo, ECG and the consultation all in one visit. The summary was in my portal before I got home.",
    name: "Hasan B.",
    detail: "Cardiology patient",
  },
  {
    quote: "As an expat, having a clinic where every doctor speaks English and explains things clearly is priceless.",
    name: "Sarah M.",
    detail: "Telehealth & Family Medicine",
  },
];

export const stats = [
  { value: "17", label: "Years caring for Ankara" },
  { value: "40+", label: "Doctors and clinical staff" },
  { value: "98%", label: "Patients who would recommend us" },
  { value: "24h", label: "Typical lab result turnaround" },
];

export const insurers = [
  "SGK (State Insurance)",
  "Allianz",
  "AXA Sigorta",
  "Anadolu Sigorta",
  "Acıbadem Sigorta",
  "Mapfre",
  "Cigna Global",
  "Bupa Global",
  "Generali",
  "Groupama",
];

export const plans = [
  {
    name: "Essential Check",
    price: 3900,
    cadence: "one-off",
    description: "A thorough baseline for healthy adults under 40.",
    features: ["Physician consultation", "Full blood count and metabolic panel", "Cholesterol and blood sugar", "Urine analysis", "Written report in your portal"],
    featured: false,
  },
  {
    name: "Complete Health",
    price: 7900,
    cadence: "one-off",
    description: "Our most popular screening for adults over 40.",
    features: ["Everything in Essential", "ECG and cardiac risk score", "Thyroid, vitamin D and B12", "Abdominal ultrasound", "Eye pressure check", "Follow-up review call"],
    featured: true,
  },
  {
    name: "Aster Membership",
    price: 1450,
    cadence: "per month",
    description: "Unlimited family medicine and priority access all year.",
    features: ["Unlimited family medicine visits", "Same or next-day appointments", "Annual Complete Health check", "Unlimited telehealth", "15% off specialist visits", "Direct message your doctor"],
    featured: false,
  },
];

export const faqs = [
  {
    category: "Appointments",
    items: [
      { q: "How do I book an appointment?", a: "Book online any time using our booking page, call us on +90 000 000 00 00, or message us on WhatsApp. Online booking shows real-time availability for every doctor." },
      { q: "Can I get a same-day appointment?", a: "Yes. We keep same-day slots in family medicine and pediatrics every day. Book early in the morning for the best choice of times." },
      { q: "How do I cancel or reschedule?", a: "You can reschedule or cancel from the patient portal or by phone. Please give at least 12 hours' notice so we can offer the slot to someone else." },
      { q: "Do you offer video consultations?", a: "Yes. Telehealth appointments are available for follow-ups, results, prescription renewals and many minor illnesses." },
    ],
  },
  {
    category: "Insurance & payment",
    items: [
      { q: "Which insurance do you accept?", a: "We work directly with SGK and most major private and international insurers. See the Insurance & Pricing page for the full list." },
      { q: "What payment methods do you accept?", a: "Cash, all major credit and debit cards, and contactless payments. Installments are available on treatment plans over ₺10,000." },
      { q: "Will I know the cost before treatment?", a: "Always. You receive a written estimate before any test or procedure that isn't covered in full." },
    ],
  },
  {
    category: "Your visit",
    items: [
      { q: "What should I bring to my first visit?", a: "Your ID or passport, insurance card, a list of current medications and any previous test results or letters." },
      { q: "Is there parking?", a: "Yes, free underground parking for patients with step-free access to reception. Validate your ticket at the front desk." },
      { q: "Can someone come with me?", a: "Of course. You're welcome to bring a family member or friend to any appointment. Interpreters are available on request." },
    ],
  },
  {
    category: "Privacy & records",
    items: [
      { q: "How is my medical data protected?", a: "Records are encrypted at rest and in transit, access is logged and limited to your care team, and we comply with KVKK and GDPR. You can request a copy of your data at any time." },
      { q: "How do I access my test results?", a: "Results appear in the patient portal, usually within 24 hours, with a note from your doctor." },
    ],
  },
];

export type Article = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  date: string;
  readMinutes: number;
  body: { heading?: string; paragraphs: string[]; list?: string[] }[];
};

export const articles: Article[] = [
  {
    slug: "know-your-blood-pressure",
    title: "Know your numbers: a plain guide to blood pressure",
    excerpt: "What the two numbers mean, when to worry, and five changes that make a measurable difference.",
    category: "Heart health",
    author: "Dr. Murat Demir",
    date: "2026-11-28",
    readMinutes: 6,
    body: [
      { paragraphs: ["High blood pressure rarely causes symptoms, which is why it's often called a silent condition. The good news: it's easy to measure and very treatable."] },
      { heading: "What the numbers mean", paragraphs: ["The top number (systolic) is the pressure when your heart beats. The bottom number (diastolic) is the pressure between beats. A healthy reading for most adults is below 120/80 mmHg."] },
      { heading: "Five changes that work", paragraphs: ["Small, consistent changes add up. Each of these can lower systolic pressure by several points:"], list: ["Cut back on salt, aim for under 5g a day", "Walk briskly for 30 minutes, five days a week", "Limit alcohol", "Sleep 7 to 8 hours", "Take readings at home and share them with your doctor"] },
      { heading: "When to see us", paragraphs: ["If your home readings are regularly above 135/85, book a check-up. If you ever see a reading above 180/120 with chest pain, shortness of breath or vision changes, call 112."] },
    ],
  },
  {
    slug: "childhood-vaccine-schedule",
    title: "Your child's vaccine schedule, explained",
    excerpt: "Which vaccines happen when, what side effects are normal, and how to make the visit easier.",
    category: "Children's health",
    author: "Dr. Zeynep Kaya",
    date: "2026-11-12",
    readMinutes: 5,
    body: [
      { paragraphs: ["Vaccines are one of the most effective tools we have to keep children healthy. Here's what to expect in the first years."] },
      { heading: "Normal side effects", paragraphs: ["Mild fever, fussiness and a sore spot at the injection site are common and usually pass within 48 hours."] },
      { heading: "Making the visit easier", paragraphs: ["A few simple things help:"], list: ["Bring a favourite toy or blanket", "Feed babies during or right after the injection", "Stay calm, children read your mood", "Plan a quiet afternoon"] },
    ],
  },
  {
    slug: "migraine-triggers",
    title: "Finding your migraine triggers",
    excerpt: "A practical, two-week method to identify what sets off your migraines, and what to do next.",
    category: "Neurology",
    author: "Dr. Selin Öztürk",
    date: "2026-10-30",
    readMinutes: 7,
    body: [
      { paragraphs: ["Migraine is more than a bad headache. Understanding your personal triggers is one of the most powerful steps you can take."] },
      { heading: "Keep a two-week diary", paragraphs: ["Note sleep, meals, caffeine, screen time, stress and, for women, cycle day. Patterns usually appear within two weeks."] },
      { heading: "Common triggers", paragraphs: ["Everyone is different, but these come up most often:"], list: ["Irregular sleep", "Skipped meals", "Dehydration", "Bright or flickering light", "Hormonal changes"] },
    ],
  },
  {
    slug: "skin-check-guide",
    title: "The ABCDE guide to checking your moles",
    excerpt: "A five-minute monthly self-check that can catch skin cancer early.",
    category: "Dermatology",
    author: "Dr. Deniz Aydın",
    date: "2026-10-14",
    readMinutes: 4,
    body: [
      { paragraphs: ["Most skin cancers are curable when found early. A monthly self-check takes five minutes."] },
      { heading: "The ABCDE rule", paragraphs: ["Look for any mole that shows:"], list: ["Asymmetry", "Border irregularity", "Colour variation", "Diameter over 6mm", "Evolving size, shape or colour"] },
      { heading: "When to book", paragraphs: ["If a mole matches any of these, or simply looks different from the rest, book a skin check."] },
    ],
  },
  {
    slug: "preparing-for-blood-tests",
    title: "How to prepare for a blood test",
    excerpt: "Fasting, medications and timing: what actually matters for accurate results.",
    category: "Diagnostics",
    author: "Dr. Elif Arslan",
    date: "2026-09-22",
    readMinutes: 3,
    body: [
      { paragraphs: ["Good preparation means accurate results and fewer repeat tests."] },
      { heading: "Fasting", paragraphs: ["For glucose and cholesterol tests, fast for 8 to 12 hours. Water is fine and helps."] },
      { heading: "Medications", paragraphs: ["Keep taking regular medication unless your doctor says otherwise. Tell the nurse about any supplements, especially biotin."] },
    ],
  },
  {
    slug: "menopause-myths",
    title: "Five menopause myths, and what the evidence says",
    excerpt: "Separating fact from fiction on symptoms, HRT and long-term health.",
    category: "Women's health",
    author: "Dr. Ayşe Çelik",
    date: "2026-09-05",
    readMinutes: 6,
    body: [
      { paragraphs: ["Menopause affects every woman differently, yet myths still shape many decisions. Here's what current evidence tells us."] },
      { heading: "Myth: HRT is always dangerous", paragraphs: ["For most healthy women under 60, the benefits of HRT outweigh the risks. The right choice depends on your history, which is why an individual consultation matters."] },
    ],
  },
];

export const jobs = [
  { title: "Family Physician", type: "Full-time", team: "Clinical", location: "Ankara, on site" },
  { title: "Registered Nurse, Pediatrics", type: "Full-time", team: "Nursing", location: "Ankara, on site" },
  { title: "Patient Experience Coordinator", type: "Full-time", team: "Front of house", location: "Ankara, on site" },
  { title: "Medical Laboratory Technician", type: "Shift-based", team: "Diagnostics", location: "Ankara, on site" },
  { title: "Physiotherapist", type: "Part-time", team: "Orthopedics", location: "Ankara, on site" },
];

export const timeSlots = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00"];

export function getService(slug: string) {
  return services.find((s) => s.slug === slug);
}
export function getDoctor(slug: string) {
  return doctors.find((d) => d.slug === slug);
}
export function getArticle(slug: string) {
  return articles.find((a) => a.slug === slug);
}
export function doctorsFor(serviceSlug: string) {
  return doctors.filter((d) => d.serviceSlug === serviceSlug);
}

export const formatTRY = (n: number) =>
  new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 }).format(n);

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
