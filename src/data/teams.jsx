// Team content for the page. Ids and names must match lib/teams.js on the server.
// The first paragraph of `description` shows on the card, the rest opens with "Read more".
// Icons are 24x24 line drawings drawn with currentColor.
export const MAX_TEAMS = 2; // keep the same as lib/teams.js

export const TEAMS = [
  {
    id: 'action',
    name: 'Action Team',
    tag: 'Mobilizer',
    description: [
      'The Action Team is primarily responsible for evangelism and outreach activities within the campus. Its mission is to mobilize students to actively participate in spreading the Gospel through intentional and relational approaches. The team emphasizes the ‘Pray, Care, Share’ strategy, which encourages members to pray for individuals, show genuine care, and share the message of Christ.',
      'Members of this team receive structured training in important areas such as Church History, Muslim Evangelism, and understanding the role of the Holy Spirit in ministry. These trainings equip students with both knowledge and confidence to engage in meaningful conversations about faith.',
    ],
    programs: [
      { name: 'Outreach', when: 'Tuesday, 5:30 PM' },
      { name: 'Team gathering', when: 'Friday, 5:30 PM', where: 'Tsidkachn church' },
    ],
    contacts: [
      { name: 'Kena', phone: '+251963740276' },
      { name: 'Haymi', phone: '+251906322481' },
    ],
    icon: <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />,
  },
  {
    id: 'bible-study',
    name: 'Bible Study Team',
    tag: 'Mobilizer',
    description: [
      'The Bible Study Team focuses on deepening students’ understanding of Scripture through both personal and group study. The team uses the Topical Bible Study (TBS) method.',
      'This approach creates an interactive learning environment where members actively engage with Scripture rather than passively receiving information. Students are encouraged to ask questions, share insights, and grow together under the guidance of the Holy Spirit.',
      'The team plays a vital role in strengthening the biblical foundation of the fellowship.',
    ],
    programs: [
      { name: 'Team program', when: 'Friday, 5:30 PM to 8:00 PM', where: 'Assembly of God church' },
    ],
    contacts: [
      { name: 'Nardos', phone: '+251941461432' },
      { name: 'Naftehe', phone: '+251917110582' },
    ],
    icon: (
      <>
        <path d="M12 6.5C10 5 7 4.5 3 5v13c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5Z" />
        <path d="M12 6.5V19.5" />
      </>
    ),
  },
  {
    id: 'choir',
    name: 'Choir Team',
    description: [
      'The Choir Team serves the fellowship through music and worship. It plays a central role in creating an atmosphere of praise and spiritual connection during fellowship gatherings.',
      'Members are given opportunities to develop their musical talents through vocal training and instrumental practice. The team welcomes anyone with a passion for worship, regardless of their skill level, and helps them grow both musically and spiritually.',
      'The Choir leads worship sessions on Mondays and Wednesdays, contributing significantly to the fellowship’s spiritual life.',
    ],
    programs: [
      { name: 'Team program', when: 'Thursday, 5:30 PM to 8:00 PM', where: 'Tsidkachn church' },
    ],
    contacts: [
      { name: 'Lealem', phone: '+251937101569' },
      { name: 'Ayresam', phone: '+251905577334' },
    ],
    icon: (
      <>
        <path d="M9 18V5l11-2v13" />
        <circle cx="6.5" cy="18" r="2.5" />
        <circle cx="17.5" cy="16" r="2.5" />
      </>
    ),
  },
  {
    id: 'holistic',
    name: 'Holistic Team',
    tag: 'Mobilizer',
    description: [
      'The Holistic Team is dedicated to demonstrating Christ’s love through practical actions and social ministry. It focuses on addressing the physical, emotional, and social needs of individuals both within and outside the fellowship.',
      'Key activities include regular visits to orphanages, providing support to students in need, organizing blood donation initiatives, and facilitating book clubs for intellectual and personal growth.',
      'This team emphasizes the importance of living out faith through tangible acts of kindness and compassion.',
    ],
    programs: [
      { name: 'Safety Home program', when: 'Wednesday, 5:30 PM' },
      { name: 'Team program', when: 'Friday, 5:30 PM to 8:00 PM', where: 'Assembly of God church' },
    ],
    contacts: [
      { name: 'Yelibe', phone: '+251952431092' },
      { name: 'Daniel', phone: '+251929095740' },
    ],
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 3a9 9 0 0 1 0 18M3 12h18" />
        <path d="M12 3c-2.5 2.5-3.5 5.5-3.5 9s1 6.5 3.5 9" />
      </>
    ),
  },
  {
    id: 'literature',
    name: 'Literature Team',
    tag: 'Horeb',
    description: [
      'The Literature Team uses creative arts as a means of sharing the Gospel and engaging the campus community. It provides a platform for students who are interested in artistic expression, including poetry, drawing, acting, directing, and writing short stories.',
      'Through creative performances and written works, the team communicates spiritual messages in impactful and relatable ways. It also offers training sessions to help members refine their talents and effectively use them for ministry.',
    ],
    programs: [
      { name: 'Training session', when: 'Thursday, 5:30 PM to 8:00 PM', where: 'Tsidkachn church' },
    ],
    contacts: [
      { name: 'Meron', phone: '+251961929753' },
      { name: 'Biruk', phone: '+251968055200' },
    ],
    icon: (
      <>
        <path d="M20 4C12 4 7 8 6.5 16c7.5 1 13-3 13.5-12Z" />
        <path d="M4 21c1.5-5 5-9 10-11.5" />
      </>
    ),
  },
  {
    id: 'prayer',
    name: 'Prayer Team',
    tag: 'Mobilizer',
    description: [
      'The Prayer Team focuses on cultivating a strong culture of prayer within the fellowship. It encourages students to develop a consistent and meaningful personal prayer life while also engaging in corporate prayer.',
      'The team organizes intercessory prayer sessions, supports students by praying for their needs, and teaches biblical principles of prayer. It also serves as a spiritual backbone for the fellowship by covering all activities in prayer.',
    ],
    programs: [
      { name: 'Team program', when: 'Wednesday, 5:30 PM to 8:00 PM', where: 'Tsidkachn church' },
    ],
    contacts: [
      { name: 'Efrata', phone: '+251911510507' },
      { name: 'Samuel', phone: '+251979246527' },
    ],
    icon: (
      <>
        <path d="M12 3c-1 2-3 5-3 9v4l-3 3h6V3Z" />
        <path d="M12 3c1 2 3 5 3 9v4l3 3h-6" />
      </>
    ),
  },
  {
    id: 'shepherd',
    name: 'Shepherds Team',
    tag: 'Mobilizer',
    description: [
      'The Shepherds Team is responsible for leadership, coordination, and oversight of Small Groups. It ensures that each group functions effectively and aligns with the overall vision of the fellowship.',
      'Members of this team receive intensive training in leadership, mentorship, coaching, and personal development. They play a key role in guiding other students, resolving challenges, and fostering spiritual growth within groups.',
      'This team is essential for maintaining structure, accountability, and long-term sustainability of the fellowship.',
    ],
    programs: [
      { name: 'Team program', when: 'Friday, 5:30 PM to 8:00 PM', where: 'Tsidkachn church' },
    ],
    contacts: [
      { name: 'Barkot', phone: '+251946852235' },
      { name: 'Mihretab', phone: '+251913650065' },
    ],
    icon: (
      <>
        <path d="M9 21V9a4 4 0 1 1 8 0" />
        <path d="M9 13H5" />
        <circle cx="17" cy="16" r="2.5" />
        <path d="M13.5 21c.5-1.5 2-2.5 3.5-2.5s3 1 3.5 2.5" />
      </>
    ),
  },
  {
    id: 'ds',
    name: 'Digital Strategy Team',
    description: [
      'The Digital Strategy Team focuses on leveraging digital platforms to support the fellowship’s mission. It is responsible for communication, content creation, and online outreach.',
      'The team manages social media platforms, designs digital materials, and helps share announcements, teachings, and events with a wider audience. It also plays a key role in connecting students through technology and enhancing the fellowship’s visibility on campus.',
      'Through innovation and creativity, the team ensures that the fellowship remains relevant in a digital age.',
    ],
    programs: [
      { name: 'Team program', when: 'Wednesday, 5:30 PM to 8:00 PM', where: 'Tsidkachn church' },
    ],
    contacts: [
      { name: 'Hawi', phone: '+251911773084' },
      { name: 'Miracle', phone: '+251978451965' },
    ],
    icon: (
      <>
        <rect x="3" y="4" width="18" height="12" rx="2" />
        <path d="M8 20h8M12 16v4" />
        <path d="m10 8.5 3 1.5-3 1.5Z" />
      </>
    ),
  },
];

export const teamById = Object.fromEntries(TEAMS.map((t) => [t.id, t]));
