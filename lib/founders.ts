export const foundingStory = {
  title: "We were friends first",
  opening: "The three of us were working on different AI projects.",
  projects: "Ramzy was building a tool to review real estate deals. Alex worked on software for lawyers and wealth managers. Sid had built a system to analyze customer support calls.",
  year: "2025",
};

export const alexLinkedIn = "https://www.linkedin.com/in/alexsok";

export const founders = [
  {
    name: "Ramzy Azar",
    role: "Co-founder & COO",
    summary: "Ramzy built an AI tool to review real estate deals at his investment firm. He now leads operations and finance at Endurance.",
    bio: "Ramzy was a principal at a real estate investment firm. He now leads operations and finance at Endurance.",
  },
  {
    name: "Alex Sok",
    role: "Co-founder & CEO",
    summary: "Alex started in an AI research lab in 2018. He went on to lead AI product teams in wealth management and legal services.",
    bio: "Alex started in an AI research lab in 2018. He worked at Tetration and Cisco and led AI product teams in wealth management and legal services.",
    linkedIn: alexLinkedIn,
  },
  {
    name: "Sid Bhambhani",
    role: "Co-founder & CTO",
    summary: "Sid leads engineering at Endurance. Over 25 years in software, he’s built and sold a company of his own.",
    bio: "Sid leads engineering at Endurance. In 25 years of building software, he’s founded, run and sold a company of his own.",
  },
];

export const founderNames = new Intl.ListFormat("en-US").format(founders.map(person => person.name));
