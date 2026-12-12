export const today = "2026-06-17";
export const now = "08:00";
export const channels = ["Instagram", "TikTok", "Facebook", "X"] as const;
export type Channel = (typeof channels)[number];
export type Status = "Draft" | "Scheduled" | "Published";
export type Post = {
  id: number;
  channel: Channel;
  caption: string;
  art: number;
  date: string;
  time: string;
  status: Status;
};
export const media = [
  "Cherry soda",
  "Good mood",
  "Lemon squeeze",
  "Off duty",
  "Berry mix",
  "Happy hour",
  "Poolside",
  "Citrus club",
  "Double trouble",
  "Weekend market",
  "Peach soda",
  "Stay cool",
  "Melon pop",
  "Sunday swirl",
];
export function shift(date: string, n: number) {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export function monday(date: string) {
  return shift(date, -((new Date(date).getUTCDay() + 6) % 7));
}
export function stamp(
  date: string,
  options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" },
) {
  return new Date(date).toLocaleDateString("en-AU", {
    ...options,
    timeZone: "UTC",
  });
}
export function clock(time: string) {
  const hour = Number(time.slice(0, 2));
  return (hour % 12 || 12) + ":" + time.slice(3) + (hour >= 12 ? " pm" : " am");
}
function seed(
  art: number,
  channel: Channel,
  time: string,
  caption: string,
  draft = false,
): Post {
  const date = shift(monday(today), Math.floor(art / 2));
  return {
    id: art + 1,
    channel,
    time,
    caption,
    art,
    date,
    status: date < today ? "Published" : draft ? "Draft" : "Scheduled",
  };
}
export const initial = [
  seed(
    0,
    "Instagram",
    "09:00",
    "Cherry Pop just landed. Tart cherries, real juice and a big little fizz. 🍒",
  ),
  seed(
    1,
    "Facebook",
    "15:30",
    "A little Monday mood boost from the crew at Pip Pop. What’s in your fridge?",
  ),
  seed(
    2,
    "TikTok",
    "10:30",
    "How we squeeze three lemons into one tiny can. Behind the scenes at the shed. #PipPop",
  ),
  seed(
    3,
    "Instagram",
    "17:00",
    "Clock off. Crack open. Meet us by the water at five.",
  ),
  seed(
    4,
    "Instagram",
    "09:30",
    "Two flavours, one very fizzy friendship. Tag your plus one for a chance to win a mixed case.",
  ),
  seed(
    5,
    "X",
    "16:00",
    "Happy hour at the taproom! Bring a mate for two sodas for the price of one until six.",
  ),
  seed(
    6,
    "Facebook",
    "11:00",
    "Poolside essentials, sorted. Save this post for our favourite picnic spots around Brisbane.",
  ),
  seed(
    7,
    "Instagram",
    "18:30",
    "Citrus Club members get the first sip of our new batch this Friday. Check your inbox for the invite.",
    true,
  ),
  seed(
    8,
    "TikTok",
    "08:30",
    "Double trouble in the packing room. See how our cherry twins get ready for the weekend.",
  ),
  seed(
    9,
    "Facebook",
    "14:00",
    "Find our pink cart at North Wharf Market tomorrow from 8 am. Free tasters all morning.",
  ),
  seed(
    10,
    "Instagram",
    "10:00",
    "Peach season in a can. Only at North Wharf today until we sell out.",
  ),
  seed(
    11,
    "X",
    "15:15",
    "Stay cool, West End. We’ve restocked the fridge at Al’s on the corner.",
    true,
  ),
  seed(
    12,
    "Instagram",
    "11:30",
    "A slice of Sunday. Watermelon, mint and a splash of soda over crushed ice.",
    true,
  ),
  seed(
    13,
    "TikTok",
    "17:30",
    "One last swirl before Monday. Watch us turn leftover sorbet into a soda float.",
  ),
];
