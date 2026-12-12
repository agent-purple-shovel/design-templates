export const archive = {
  station: "Millbank Community Radio",
  title: "The last night train",
};
export const speakers = {
  jm: "June Mercer",
  eb: "Eddie Bell",
  ak: "Ada King",
  rf: "Rob Finch",
};

export type Source = {
  id: string;
  guest: keyof typeof speakers;
  // Start in seconds, speaker, sentence. The next start (or end) closes the line.
  lines: [number, keyof typeof speakers, string][];
  end: number;
};

export const interviews: Source[] = [
  {
    id: "platform",
    guest: "jm",
    end: 96,
    lines: [
      [0, "rf", "Where were you when the last train came through Millbank?"],
      [5, "jm", "I was out on the platform, still in my apron from the café."],
      [11, "jm", "We’d shut the kitchen early so nobody would miss it."],
      [16, "jm", "You could hear it before you saw it, coming round the bend."],
      [22, "jm", "All the spoons in the sugar bowls started to rattle."],
      [27, "rf", "Was there much of a crowd that night?"],
      [
        31,
        "jm",
        "Oh, the whole street was there. Even the butcher brought a chair.",
      ],
      [38, "jm", "Somebody had strung paper lanterns all along the fence."],
      [44, "rf", "Did anyone get on?"],
      [47, "jm", "Just one lad with a suitcase and a bunch of yellow flowers."],
      [
        53,
        "jm",
        "He’d bought a ticket to the next stop and arranged a lift back.",
      ],
      [60, "rf", "And what do you remember about the morning after?"],
      [
        65,
        "jm",
        "I put the kettle on at six and waited for the windows to shake.",
      ],
      [72, "jm", "That was how I knew it was time to open up."],
      [77, "jm", "The water boiled away to nothing."],
      [81, "rf", "Do you still have anything from the café?"],
      [86, "jm", "I’ve got a sugar bowl up there on the shelf."],
      [91, "jm", "It’s got a little chip in the shape of a bird."],
    ],
  },
  {
    id: "cab",
    guest: "eb",
    end: 68,
    lines: [
      [0, "rf", "How long had you been driving that line?"],
      [5, "eb", "Thirty years in September, give or take a week."],
      [
        10,
        "eb",
        "I knew every gate and every dog that would run alongside us.",
      ],
      [16, "rf", "What could you see from the cab that night?"],
      [21, "eb", "Every house along the cutting had its porch light on."],
      [27, "eb", "It looked like a second town floating above the rails."],
      [33, "rf", "Did you sound the horn?"],
      [
        36,
        "eb",
        "Two short ones for the crossing, then one long one for my wife.",
      ],
      [43, "eb", "She was on the footbridge with a red umbrella."],
      [48, "rf", "What did you do with the keys?"],
      [
        52,
        "eb",
        "I put them in a brown envelope and slipped it under the office door.",
      ],
      [
        60,
        "eb",
        "I walked home along the river so I wouldn’t have to look back.",
      ],
    ],
  },
  {
    id: "signal",
    guest: "ak",
    end: 52,
    lines: [
      [0, "rf", "Tell me about the signal box."],
      [4, "ak", "It was just wide enough for a stove and two wooden chairs."],
      [
        10,
        "ak",
        "You could see the river through the gaps in the floorboards.",
      ],
      [16, "rf", "What was the last thing you wrote in the book?"],
      [
        22,
        "ak",
        "Eleven forty, down line clear. That was all there was room for.",
      ],
      [
        29,
        "ak",
        "Then I turned the page and wrote the names of everyone on shift.",
      ],
      [36, "rf", "Where is that book now?"],
      [
        40,
        "ak",
        "The school’s got it. My granddaughter found my name last winter.",
      ],
      [47, "ak", "She said my writing was just like hers."],
    ],
  },
];

// Each clip refers to the original sentences, never a copy of the text.
export type Clip = { source: string; first: number; last: number };
export const openingEdit: Clip[] = [
  { source: "cab", first: 4, last: 5 },
  { source: "platform", first: 12, last: 12 },
];
export const openingSelection: Clip = { source: "platform", first: 3, last: 4 };
