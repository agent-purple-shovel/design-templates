export const stages = ["Applied", "Screening", "Interview", "Offer", "Hired"];
export const criteria = [
  "Craft",
  "Communication",
  "Collaboration",
  "Problem solving",
];
export const reviewers = [
  { name: "Nina Brooks", role: "Design Lead" },
  { name: "Oscar Bell", role: "Hiring Manager" },
];
export type Card = { scores: number[]; note: string };
function candidate(
  name: string,
  role: string,
  city: string,
  years: number,
  stage: number,
  saved: boolean,
  first: Card,
  second: Card,
) {
  return { name, role, city, years, stage, saved, cards: [first, second] };
}
const blank = { scores: [0, 0, 0, 0], note: "" };
export const people = [
  candidate(
    "Mina Park",
    "Senior Product Designer",
    "Melbourne",
    7,
    2,
    true,
    {
      scores: [5, 4, 5, 4],
      note: "Beautiful systems thinking. Mina walked us through a complex checkout redesign with real clarity.",
    },
    {
      scores: [4, 5, 4, 3],
      note: "Strong facilitator who brings engineers into discovery early. I’d like to hear more about measuring impact.",
    },
  ),
  candidate(
    "Theo Watts",
    "Product Designer",
    "Sydney",
    4,
    1,
    false,
    blank,
    blank,
  ),
  candidate(
    "Amara Cole",
    "Brand Designer",
    "Brisbane",
    6,
    3,
    true,
    {
      scores: [5, 5, 4, 5],
      note: "Amara’s festival identity worked just as well on a wristband as it did on a billboard.",
    },
    {
      scores: [5, 4, 5, 4],
      note: "Set a clear direction for the launch and gave the illustrators room to experiment.",
    },
  ),
  candidate(
    "Luca Moretti",
    "UX Researcher",
    "Perth",
    5,
    2,
    false,
    {
      scores: [4, 5, 5, 3],
      note: "Excellent at building trust with participants. Explore how Luca handles conflicting signals.",
    },
    blank,
  ),
  candidate(
    "Sofia Reyes",
    "Product Designer",
    "Adelaide",
    3,
    0,
    false,
    blank,
    blank,
  ),
  candidate(
    "Eli Walker",
    "Design Engineer",
    "Hobart",
    6,
    1,
    false,
    blank,
    blank,
  ),
  candidate(
    "Iris Tan",
    "Senior Product Designer",
    "Sydney",
    8,
    2,
    false,
    {
      scores: [5, 3, 4, 5],
      note: "Impressive prototyping skills. The demo could use a shorter introduction.",
    },
    {
      scores: [4, 4, 5, 5],
      note: "Paired with our engineer to spot an accessibility issue and sketched a fix on the spot.",
    },
  ),
  candidate(
    "Noah Davis",
    "Brand Designer",
    "Melbourne",
    4,
    0,
    false,
    blank,
    blank,
  ),
];
export type Candidate = (typeof people)[number];
export function average(card: Card) {
  return (card.scores.reduce((a, b) => a + b, 0) / criteria.length).toFixed(1);
}
