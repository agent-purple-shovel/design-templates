export const customers = [
  {
    name: "Olivia Bennett",
    city: "Melbourne",
    since: "Sep 2023",
    subject: "Changing my delivery address",
    order: "4821",
    status: "Processing",
    product: "Halo Headphones",
    variant: "Butter yellow",
    price: 249,
    messages: [
      {
        time: "10:38",
        mine: false,
        text: "Hi! I just placed an order for the Halo headphones and realised I used my old address. Can I still change it?",
      },
      {
        time: "10:40",
        mine: true,
        text: "Hi Olivia! 👋 I can help with that. Is it order #4821, placed this morning?",
      },
      {
        time: "10:42",
        mine: false,
        text: "Yes, that’s the one! Could you send it to 18 Wattle Lane, Carlton VIC 3053 instead? Thanks so much 😊",
      },
    ],
    suggestion:
      "Of course, Olivia! I’ll update the address on order #4821 before it ships. You’ll get a confirmation email with the new details shortly.",
    history: [
      [
        "Choosing a colour",
        "12 May",
        "Olivia wanted a warm yellow finish. We sent a comparison of Butter yellow and Sand.",
      ],
      [
        "Gift wrapping",
        "4 Dec",
        "Confirmed that the price is hidden on the packing slip for gifts.",
      ],
    ],
  },
  {
    name: "Noah Park",
    city: "Sydney",
    since: "Feb 2024",
    subject: "Where’s my parcel?",
    order: "4818",
    status: "In transit",
    product: "Pocket Speaker",
    variant: "Terracotta",
    price: 89,
    messages: [
      {
        time: "10:36",
        mine: false,
        text: "The tracking link hasn’t updated since Monday. Is my speaker still on its way?",
      },
    ],
    suggestion:
      "Hi Noah, I’ll check the last scan with the courier and get back to you with a delivery update today.",
    history: [
      [
        "Weekend delivery",
        "2 Apr",
        "Noah prefers to receive parcels on weekdays.",
      ],
    ],
  },
  {
    name: "Amara Ellis",
    city: "Brisbane",
    since: "Jun 2022",
    subject: "Exchange for a different colour",
    order: "4805",
    status: "Delivered",
    product: "Halo Headphones",
    variant: "Butter yellow",
    price: 249,
    messages: [
      {
        time: "10:28",
        mine: false,
        text: "I love the sound but I’d like to swap these for the green pair. Do I need to return the case too?",
      },
    ],
    suggestion:
      "Hi Amara! Please send the case and cable back with the headphones. I’ll check stock of Sage for your exchange.",
    history: [
      [
        "Pairing two devices",
        "23 Feb",
        "Helped Amara switch from her laptop to her phone.",
      ],
    ],
  },
  {
    name: "Hugo Martín",
    city: "Hobart",
    since: "May 2025",
    subject: "Gift note for my order",
    order: "4820",
    status: "Processing",
    product: "Pocket Speaker",
    variant: "Terracotta",
    price: 89,
    messages: [
      {
        time: "10:15",
        mine: false,
        text: "Can you add a birthday message before this goes out? It’s a present for my sister.",
      },
    ],
    suggestion:
      "Hi Hugo! What would you like the note to say? I’ll check with the packing team straight away.",
    history: [],
  },
  {
    name: "Lily Nguyen",
    city: "Perth",
    since: "Oct 2023",
    subject: "Pairing with a laptop",
    order: "4762",
    status: "Delivered",
    product: "Halo Headphones",
    variant: "Butter yellow",
    price: 249,
    messages: [
      {
        time: "9:54",
        mine: false,
        text: "My phone connects fine but I can’t see Halo on my laptop. What should I try?",
      },
    ],
    suggestion:
      "Hi Lily, could you disconnect Halo from your phone first, then hold the pairing button until the light pulses and check your laptop’s Bluetooth menu again?",
    history: [
      ["Spare cable", "7 Mar", "Sent a link to the USB-C charging cable."],
    ],
  },
  {
    name: "Ben Okafor",
    city: "Adelaide",
    since: "Apr 2025",
    subject: "Tax invoice request",
    order: "4798",
    status: "Delivered",
    product: "Pocket Speaker",
    variant: "Terracotta",
    price: 89,
    messages: [
      {
        time: "9:36",
        mine: false,
        text: "Could I get a copy of the tax invoice for my studio records?",
      },
    ],
    suggestion:
      "Hi Ben! I can resend the invoice to the email on your order. Would you like me to include your studio name?",
    history: [],
  },
  {
    name: "Isla Woods",
    city: "Darwin",
    since: "Jul 2024",
    subject: "Replacement ear cushions",
    order: "4550",
    status: "Delivered",
    product: "Halo Headphones",
    variant: "Butter yellow",
    price: 249,
    messages: [
      {
        time: "9:18",
        mine: false,
        text: "Are the yellow cushions sold separately? Mine are looking a bit worn.",
      },
    ],
    suggestion:
      "Hi Isla, we do have replacement cushions. I’ll check when the yellow ones are back in stock.",
    history: [
      [
        "Cleaning advice",
        "14 Aug",
        "Recommended a dry cloth for the ear cushions.",
      ],
    ],
  },
  {
    name: "Max Cooper",
    city: "Geelong",
    since: "Mar 2025",
    subject: "Thanks for your help!",
    order: "4778",
    status: "Delivered",
    product: "Pocket Speaker",
    variant: "Terracotta",
    price: 89,
    messages: [
      {
        time: "9:03",
        mine: false,
        text: "That sorted it. The speaker connects perfectly now. Thank you!",
      },
    ],
    suggestion: "Glad to hear it, Max! Enjoy your speaker.",
    history: [
      [
        "Connecting a new phone",
        "10 May",
        "Helped Max clear the previous pairing.",
      ],
    ],
  },
];
export type Ticket = {
  id: number;
  resolved: boolean;
  unread: boolean;
  starred: boolean;
  draft: string;
  sent: { text: string; time: string }[];
};
export function initialTickets(): Ticket[] {
  return customers.map(({ suggestion }, id) => ({
    id,
    resolved: id === 7,
    unread: [1, 2, 4].includes(id),
    starred: [1, 5].includes(id),
    draft: suggestion,
    sent: [],
  }));
}
