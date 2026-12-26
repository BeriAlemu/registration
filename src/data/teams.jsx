// Team content for the page. Ids must match lib/teams.js on the server.
// Icons are 24x24 line drawings drawn with currentColor.
export const TEAMS = [
  {
    id: 'action',
    name: 'Action Team',
    tagline: 'Turning ideas into action',
    description:
      'Organises and carries out the fellowship’s activities, events and initiatives. The team coordinates programmes and makes sure every plan is delivered well.',
    goodFor: 'Planners, organisers and people who get things done',
    icon: <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />,
  },
  {
    id: 'bible-study',
    name: 'Bible Study Team',
    tagline: 'Growing in the Word',
    description:
      'Leads Bible study sessions where we read and understand Scripture together, encourages spiritual growth, and helps members go deeper in God’s Word.',
    goodFor: 'People who love Scripture and want to help others dig deeper',
    icon: (
      <>
        <path d="M12 6.5C10 5 7 4.5 3 5v13c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5Z" />
        <path d="M12 6.5V19.5" />
      </>
    ),
  },
  {
    id: 'ds',
    name: 'DS Team',
    tagline: 'Digital & creative support',
    description:
      'Runs the fellowship’s digital side: communication, creative content, media, technology and other digital work that keeps members connected.',
    goodFor: 'Designers, photographers, writers and tech lovers',
    icon: (
      <>
        <rect x="3" y="4" width="18" height="12" rx="2" />
        <path d="M8 20h8M12 16v4" />
        <path d="m10 8.5 3 1.5-3 1.5Z" />
      </>
    ),
  },
  {
    id: 'prayer',
    name: 'Prayer Team',
    tagline: 'Standing in the gap',
    description:
      'Builds and keeps a strong culture of prayer. The team organises prayer sessions, encourages members to pray together and supports the spiritual life of the fellowship.',
    goodFor: 'People with a heart for intercession',
    icon: (
      <>
        <path d="M12 3c-1 2-3 5-3 9v4l-3 3h6V3Z" />
        <path d="M12 3c1 2 3 5 3 9v4l3 3h-6" />
      </>
    ),
  },
  {
    id: 'shepherd',
    name: 'Shepherd Team',
    tagline: 'Caring for every member',
    description:
      'Cares for members, builds relationships and gives encouragement, so that everyone feels welcomed, supported and connected, especially the Fresh Batch.',
    goodFor: 'Caring, approachable people who listen well',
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
    id: 'holistic',
    name: 'Holistic Team',
    tagline: 'Whole-person growth',
    description:
      'Focuses on members’ overall development and wellbeing, encouraging growth in every part of life: spiritual, personal, social and practical.',
    goodFor: 'People who want to help others thrive in all of life',
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 3a9 9 0 0 1 0 18M3 12h18" />
        <path d="M12 3c-2.5 2.5-3.5 5.5-3.5 9s1 6.5 3.5 9" />
      </>
    ),
  },
  {
    id: 'choir',
    name: 'Choir Team',
    tagline: 'Lifting voices in worship',
    description:
      'Leads the fellowship in worship through song. The team rehearses together, leads praise and worship at gatherings and helps everyone lift their voices to God.',
    goodFor: 'Singers, musicians and worshippers at heart',
    icon: (
      <>
        <path d="M9 18V5l11-2v13" />
        <circle cx="6.5" cy="18" r="2.5" />
        <circle cx="17.5" cy="16" r="2.5" />
      </>
    ),
  },
];

export const teamById = Object.fromEntries(TEAMS.map((t) => [t.id, t]));
