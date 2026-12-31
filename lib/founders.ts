export const foundingStory = {
  title: "We were friends first",
  opening: "The three of us were working on different AI projects.",
  projects: "Ramzy was building a tool to review real estate deals. Alex worked on software for lawyers and wealth managers. Sid had built a system to analyze customer support calls.",
  year: "2025",
};

export const alexLinkedIn = "https://www.linkedin.com/in/alexsok";

export const founders = [
  {
    name: "Alex Sok",
    role: "Co-founder & CEO",
    bio: "Alex is a three-time founder. He began working in AI in 2018 at a lab Cisco later acquired, then led AI teams in finance and law. He also supported Final, a Y\u00a0Combinator startup acquired by Goldman Sachs whose co-founder later helped build the Apple Card, and Tala Security, later acquired by Intuit.",
    linkedIn: alexLinkedIn,
  },
  {
    name: "Ramzy Azar",
    role: "Co-founder & COO",
    bio: "Ramzy has 10+ years of experience in private equity and operations. As a principal, he grew a real estate private equity fund from $0 to $120\u00a0million. He studied at UC Berkeley Haas School of Business. He now leads operations and finance at Endurance.",
  },
  {
    name: "Sid Bhambhani",
    role: "Co-founder & CTO",
    bio: "Sid has 25 years of software experience. He founded Summatti in 2017 to analyze customer conversations and sold it to PartnerHero in 2023. He now leads engineering at Endurance.",
  },
];

export const founderNames = new Intl.ListFormat("en-US").format(founders.map(person => person.name));
