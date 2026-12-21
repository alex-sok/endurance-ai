export const foundingStory = {
  title: "The morning after the demo",
  opening: "In 2024, Ramzy built an AI prototype at his real estate firm. Getting it to work once raised a harder question. Could his team use it the next morning without him in the room?",
  year: "2025",
};

export const alexLinkedIn = "https://www.linkedin.com/in/alexsok";

export const founders = [
  {
    name: "Ramzy Azar",
    role: "Co-founder & COO",
    summary: "Ramzy took his prototype to Alex. He now leads operations and finance at Endurance, drawing on his years in real estate investing.",
    bio: "Ramzy built the prototype as a principal at a real estate investment firm and brought it to Alex. He leads operations and finance at Endurance.",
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
