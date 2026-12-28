// Six briefs for the average. `w` holds the few words an agent changes between them; everything else on the grey page
// (average.js, slopPage) stays the same, which is the joke. `n` is what the same business says once someone has made
// decisions for it. All of them are invented.
export const BRIEFS = [
  {
    id: "bakery", sign: "Rust on cream",
    w: { brand: "Breadly", who: "bakers", place: "bakeries", what: "sourdough", stat: "faster rising" },
    n: {
      logo: "Ovn", links: ["Today's bake", "Hours", "Find us"], out: "Reserve", h1: ["Warm at", "half past", "six."], sub: "Rye, wheat, and one thing we will not tell you about until Friday.", go: "Reserve a loaf", see: "Today's bake",
      big: ["14", "h"], bigText: "From flour to shelf. We start while you have dinner.", tall: "Crust", tallText: "It should crackle when you press it. If it does not, bring it back.", listHead: "On the shelf", list: ["Rye", "Wheat", "Buns", "Crumbs"], foot: "212", footText: "loaves a day. When they are gone, we go to bed.",
    },
  },
  {
    id: "lighthouse", sign: "Neon on black",
    w: { brand: "Beaconly", who: "keepers", place: "lighthouses", what: "fog", stat: "faster flashing" },
    n: {
      logo: "Skarn", links: ["The climb", "Tides", "Boat out"], out: "Climb it", h1: ["One flash.", "ten dark.", "Repeat."], sub: "Lit every night since 1871. Open to visitors when the sea agrees.", go: "Book the climb", see: "Tide table",
      big: ["23", "nm"], bigText: "How far out you can see us. On a clear night, further.", tall: "Storm", tallText: "The stairs close at force nine. The lamp does not.", listHead: "The watch", list: ["Wind", "Swell", "Fog", "Gulls"], foot: "167", footText: "steps to the lamp. There is no lift.",
    },
  },
  {
    id: "dentist", sign: "Glass tiles",
    w: { brand: "Toothly", who: "teeth", place: "dentists", what: "molars", stat: "faster flossing" },
    n: {
      logo: "Vale", links: ["Prices", "Hours", "In pain now"], out: "Book", h1: ["It will", "hurt a", "bit."], sub: "We say so before it does, we stop when you lift a hand, and you know the price first.", go: "Book a chair", see: "All prices",
      big: ["25", "min"], bigText: "An average check-up, from coat off to coat on.", tall: "Floss", tallText: "Yes, really. Yes, every day. We can tell.", listHead: "What we do", list: ["Check", "Fill", "Pull", "Praise"], foot: "0", footText: "lollipops at the desk. Think about it.",
    },
  },
  {
    id: "ferry", sign: "Purple glow",
    w: { brand: "Ferrly", who: "passengers", place: "ferries", what: "waves", stat: "faster floating" },
    n: {
      logo: "Holm", links: ["Timetable", "Cars", "Weather"], out: "Tickets", h1: ["The 7.40", "waits for", "nobody."], sub: "Mainland to Holm and back, five times a day, in most weather.", go: "Buy a ticket", see: "Timetable",
      big: ["18", "min"], bigText: "Dock to dock. Long enough for one coffee, not for two.", tall: "Rain", tallText: "Sit downstairs, left side. The regulars will not tell you that.", listHead: "Sails at", list: ["7.40", "9.10", "15.30", "18.05"], foot: "64", footText: "seats, and a bench that belongs to the dog.",
    },
  },
  {
    id: "swordsmith", sign: "Tilted form",
    w: { brand: "Swordly", who: "knights", place: "forges", what: "steel", stat: "faster stabbing" },
    n: {
      logo: "Harrow", links: ["The forge", "Care", "Waiting list"], out: "Ask", h1: ["Folded", "eleven", "times."], sub: "Harrow and Daughter make one blade a month. Tell us what it is for and we will say yes or no.", go: "Join the list", see: "Visit the forge",
      big: ["40", "h"], bigText: "At the anvil, for a blade you can finish in one afternoon of bad decisions.", tall: "Edge", tallText: "It arrives sharp. Keep the box.", listHead: "On the wall", list: ["Long", "Short", "Kitchen", "Not yours"], foot: "12", footText: "a year. The list is honest and it is long.",
    },
  },
  {
    id: "monastery", sign: "Fake numbers",
    w: { brand: "Monkly", who: "monks", place: "monasteries", what: "prayer", stat: "faster praying" },
    n: {
      logo: "St Orrin", links: ["The day", "Honey", "Stay"], out: "Knock", h1: ["Say less.", "then even", "less."], sub: "Nine monks, eleven hives, and one hour a day when we answer the door.", go: "Stay a night", see: "Hear the bell",
      big: ["4", "am"], bigText: "The first bell. You may sleep through it. We may not.", tall: "Honey", tallText: "Eleven hives, one shelf by the gate, an honest tin for the money.", listHead: "The day", list: ["Bell", "Work", "Soup", "Quiet"], foot: "1148", footText: "is when we opened. We have no plans to pivot.",
    },
  },
];
