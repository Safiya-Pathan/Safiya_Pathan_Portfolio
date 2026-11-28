// Every word in the studio lives here. Facts come from Safiya's résumé and certificates.

export const profile = {
  name: 'Safiya Pathan',
  role: 'Electronics & Telecommunication Engineer',
  focus: 'Embedded systems · IoT · Business development · Marketing',
  place: 'Nagpur, India',
  email: 'safiyagpathan1211@gmail.com',
  // Opens Gmail's compose window in a new tab with the To: field already filled in.
  gmail: 'https://mail.google.com/mail/?view=cm&fs=1&to=safiyagpathan1211@gmail.com',
  linkedin: 'https://www.linkedin.com/in/safiyapathan12',
  github: 'https://github.com/Safiya-Pathan',
  youtube: 'https://www.youtube.com/@SafiyaTheGreat',
  artistry: 'https://safiya-pathan.github.io/artistry-coded/',
  resume: './files/Safiya-Pathan-Resume.pdf',
  degree: 'B.Tech, Electronics & Telecommunication Engineering',
  institution: 'Priyadarshini Bhagwati College of Engineering · RTM Nagpur University',
  years: '2023 – 2027',
  gpa: '8.5',
  status: 'Open to opportunities',
  intro:
    'I build small machines that sense the world, speak up in rooms where decisions get made, and draw when the day gets quiet. This studio is where all three live.',
  summary:
    'Final-year B.Tech E&TC student (GPA 8.5) with hands-on experience building IoT and embedded prototypes using the NodeMCU ESP8266, RFID and ultrasonic sensors. Skilled in C, Python, sensor interfacing and PCB design, and a Best Delegate Award winner in debate and youth parliament.',
  seeking: 'Internships in embedded systems, IoT, AI, software, research, product, business development and marketing.',
  business:
    'Beyond engineering, I work on business development, marketing and associations: building partnerships, running outreach and campaigns, and representing teams and communities.'
};

export const projects = [
  {
    id: 'parking',
    title: 'IoT Smart Parking',
    year: '2026',
    tag: 'IoT · Prototype',
    summary: 'Senses when a parking space is taken and shows every slot’s status in real time.',
    points: [
      'NodeMCU ESP8266 reads HC-SR04 ultrasonic sensors at each slot to detect vehicles by distance.',
      'Real-time slot monitoring and status indication, cutting the effort of manual parking management.'
    ],
    tools: ['NodeMCU ESP8266', 'HC-SR04', 'C', 'IoT']
  },
  {
    id: 'rfid',
    title: 'RFID Smart Attendance',
    year: 'Embedded',
    tag: 'Embedded systems',
    summary: 'Contactless attendance: tap a tag and the system records who arrived.',
    points: [
      'RFID tags identify each person to a microcontroller that records attendance automatically.',
      'Replaces paper registers, improving accuracy and cutting processing time.'
    ],
    tools: ['RFID', 'Microcontroller', 'Embedded C']
  },
  {
    id: 'evoting',
    title: 'E-Voting System',
    year: 'In progress',
    tag: 'Web · Security',
    summary: 'A digital ballot built around verification and one person, one vote.',
    points: [
      'Voter verification and a tamper-evident record of every ballot.',
      'Learning web development by building it end to end.'
    ],
    tools: ['HTML', 'CSS', 'JavaScript']
  },
  {
    id: 'artistry',
    title: 'Artistry Coded',
    year: 'Venture',
    tag: 'Founder · Handmade art',
    summary: 'My small creative business: handmade pieces, made, packed and shipped by me.',
    points: [
      'Sourcing, making, packing and logistics for every order.',
      '50+ deliveries, every customer conversation handled personally.'
    ],
    tools: ['Illustration', 'Figma', 'Operations'],
    link: 'https://safiya-pathan.github.io/artistry-coded/'
  }
];

export const experiences = [
  { role: 'Leader of the Opposition', place: 'Youth Parliament · Abhyudaya · YCCE Nagpur', year: '2025', note: 'Selected through group discussion and extempore rounds. Best Delegate Award.' },
  { role: 'Delegate · House of Zenith 2.3', place: 'Model United Nations · YCCE Nagpur', year: '2025', note: 'Verbal Mention, Special Committee on Home Affairs + IT.' },
  { role: 'Crowdfunding Coach & Teaching Mentor', place: 'U&I', year: '2025 – 26', note: 'Donor-response analysis, campaign tracking, outreach, and weekly Sunday mentoring for children. ₹4,670 raised.' },
  { role: 'Union Cabinet Minister', place: 'KratuSprZ Nagpur Student Parliament', year: '2024', note: 'Ministry of Petroleum and Natural Gas.' }
];

export const certificates = [
  { title: 'Verbal Mention · Certificate of Excellence', org: 'The House of Zenith 2.3 · YCCE', year: '2025', image: './images/certificates/mun-verbal-mention.webp' },
  { title: 'Union Cabinet Minister', org: 'KratuSprZ Nagpur Student Parliament', year: '2024', image: './images/certificates/student-parliament-2024.webp' },
  { title: 'High-Impact Crowdfunding Coach', org: 'U&I for Every Child', year: '2026', image: './images/certificates/u-and-i-crowdfunding-coach.webp', file: './files/U-and-I-Crowdfunding-Coach-Certificate.pdf' },
  { title: 'PCB Design & Fabrication', org: 'V S Informatics · PJLCE Nagpur', year: '2025', image: './images/certificates/pcb-design-fabrication.webp' },
  { title: 'Advantage Vidarbha 2026', org: 'Association for Industrial Development', year: '2026', image: './images/advantage-vidarbha-certificate.png', file: './files/Advantage-Vidarbha-2026-Certificate.pdf' },
  { title: 'First Place · Box Cricket', org: 'Technotsav · PBCOE E&TC', year: '2026', image: './images/certificates/box-cricket-first-place.webp' },
  { title: 'First Place · Badminton', org: 'Engineer’s Day · PJLCE', year: '2023', image: './images/certificates/badminton-first-place.webp' }
];

// Skills appear as tools around the workspace; `tool` names the 3D object that holds them.
export const skills = [
  { tool: 'board', name: 'Embedded & IoT', note: 'NodeMCU ESP8266, RFID, HC-SR04, microcontrollers' },
  { tool: 'iron', name: 'Hardware', note: 'Circuit design, PCB design (EasyEDA), sensor interfacing, debugging' },
  { tool: 'keyboard', name: 'Programming', note: 'C, Python, HTML, CSS, JavaScript (basic)' },
  { tool: 'mic', name: 'Communication', note: 'Public speaking, debate, negotiation' },
  { tool: 'sketchbook', name: 'Creative', note: 'Digital illustration, Figma, visual storytelling' },
  { tool: 'notebook', name: 'Leadership', note: 'Team collaboration, mentoring, event coordination' },
  { tool: 'books', name: 'Business development & marketing', note: 'Partnerships, outreach, campaigns, associations, donor and customer communication' }
];

export const memories = [
  { src: './images/forever/lakeside-portrait.webp', title: 'A walk by the lake', cat: 'Portraits' },
  { src: './images/forever/sunflower-portrait.webp', title: 'For the love of sunflowers', cat: 'Portraits' },
  { src: './images/forever/cafe-portrait.webp', title: 'An evening at the café', cat: 'Portraits' },
  { src: './images/forever/lakeside-memory.webp', title: 'At the water’s edge', cat: 'Portraits' },
  { src: './images/forever/youth-parliament.webp', title: 'At the microphone', cat: 'People' },
  { src: './images/forever/event-team.webp', title: 'Prom night', cat: 'People' },
  { src: './images/forever/community-team.webp', title: 'The people behind the work', cat: 'People' },
  { src: './images/forever/good-habits-activity.webp', title: 'A Sunday class at U&I', cat: 'People' },
  { src: './images/forever/childhood-memory.webp', title: 'An early photograph', cat: 'People' },
  { src: './images/forever/childhood-photo-memory.webp', title: 'A look back', cat: 'People' },
  { src: './images/forever/cats-together.webp', title: 'Two cats, one quiet moment', cat: 'Cats' },
  { src: './images/forever/cat-and-hand.webp', title: 'A paw to hold', cat: 'Cats' },
  { src: './images/forever/cat-at-home.webp', title: 'Milk o’clock', cat: 'Cats' },
  { src: './images/forever/coffee-and-notes.webp', title: '1:02 a.m., still building', cat: 'Cats' },
  { src: './images/forever/cat-illustration.webp', title: 'Catie', cat: 'Art' },
  { src: './images/forever/illustrated-friends.webp', title: 'Friends, in colour', cat: 'Art' },
  { src: './images/forever/illustration-pink-mirror.webp', title: 'In the mirror', cat: 'Art' },
  { src: './images/forever/illustrated-portrait.webp', title: 'A flower, held onto', cat: 'Art' },
  { src: './images/forever/artistry-studio.webp', title: 'The studio', cat: 'Art' },
  { src: './images/forever/poem-kindness.webp', title: 'World said, “Be Kind”', cat: 'Art' }
];

export const memoryCategories = ['All', 'Portraits', 'People', 'Cats', 'Art'];

export const poem = {
  title: 'World said, “Be Kind”',
  lines: [
    'Wherever we go, wherever we stay',
    'Everybody says, “Be kind”',
    'But there’s always some questions in my mind…',
    'Maybe that’s the reason,',
    'the answer to my questions',
    'I could never find.'
  ]
};

export const hoverLines = {
  dietCoke: { title: 'Diet Coke', line: 'My reset button.' },
  miniMeow: { title: 'Mini Meow', line: 'Chief Happiness Officer.' },
  niggen: { title: 'Niggen', line: 'Mini’s favourite.' },
  bank: { title: 'Grandma’s Saving Bank', line: 'The first lesson I learned about money.' },
  snomo: { title: 'Snomo', line: 'Comfort during deadlines.' },
  muffin: { title: 'Mr. Muffin', line: 'Always nearby.' },
  amber: { title: 'Amber', line: 'A little optimism.' },
  cuddle: { title: 'Cuddle', line: 'Luck for difficult days.' },
  books: { title: 'Books', line: 'Thoughts that changed how I think.' },
  camera: { title: 'Camera', line: 'Capturing moments.' },
  whiteboard: { title: 'Whiteboard', line: 'Where ideas become plans.' },
  lilies: { title: 'Spider lilies', line: 'A little reminder to bloom, even in chaos.' },
  chair: { title: 'The chair', line: 'Where the long nights happen.' },
  moon: { title: 'Moon lamp', line: 'For the late-night ideas.' },
  bunny: { title: 'Bunny lamp', line: 'A soft glow for slow evenings.' },
  poster: { title: 'Big dreams', line: 'Bigger plans.' },
  dreamcatcher: { title: 'Dreamcatcher', line: 'Make dreams come true.' },
  stopwatch: { title: 'Stopwatch', line: 'Every second counts.' },
  keychains: { title: 'Keychain collection', line: 'Tiny souvenirs, big memories.' },
  posters: { title: 'Anime posters', line: 'Stories that shaped my imagination.' },
  plainDrawer: { title: 'Drawer', line: 'Click to open or close.' },
  monitor: { title: 'Projects', line: 'Click to look closer.' },
  formal: { title: 'Formal portfolio', line: 'Click to open the full portfolio.' },
  wall: { title: 'Inspiration wall', line: 'Moments I earned.' },
  tablet: { title: 'Artistry Coded', line: 'Where engineering meets art.' },
  photos: { title: 'Memory wall', line: 'The people and little things.' },
  drawer: { title: 'Desk drawer', line: 'RESUME and contact, tucked inside.' },
  pc: { title: 'The rig', line: 'Where the builds run.' },
  board: { title: 'Breadboard', line: 'Embedded & IoT.' },
  iron: { title: 'Soldering iron', line: 'Hardware & PCB design.' },
  mic: { title: 'Microphone', line: 'Debate & public speaking.' },
  sketchbook: { title: 'Sketchbook', line: 'Illustration & design.' }
};
