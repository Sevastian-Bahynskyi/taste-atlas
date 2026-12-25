// The five rooms: one list for the drawing, the words and the price.
// `box` is the room on the plan (left, top, width, height in hundredths of its
// width), `door` the height of its doorstep in metres above the lowest sand.

export const ROOMS = [
  { id: "step", name: "The Step", price: 164, sleeps: 2, door: 5.62, box: [3, 3, 40, 31],
    text: "The door opens onto the sea wall and three stone steps. On the biggest tides the water covers two of them, and you can sit on the third with your feet in." },
  { id: "net", name: "The Net Room", price: 138, sleeps: 2, door: 5.95, box: [3, 36, 40, 27],
    text: "Nets were mended here for a hundred years, so the window is as long as the wall. A deep bath stands under it." },
  { id: "long", name: "The Long Room", price: 212, sleeps: 4, door: 5.8, box: [3, 80, 45, 31],
    text: "One big bed and two box beds built into the wall for children. The ladder is original. The mattresses are not." },
  { id: "lamp", name: "The Lamp Room", price: 176, sleeps: 2, door: 6.05, box: [50, 80, 47, 31],
    text: "The lamp in this window still shows the end of the road at night. You switch it on when it gets dark, and somebody out there is glad." },
  { id: "dry", name: "The Dry Room", price: 98, sleeps: 1, door: 6.4, box: [71, 50, 26, 28],
    text: "It faces the yard. You hear the stove and the hens and no sea at all. Good for people who came here to finish something." },
];
export const DISCOUNT = 20;     // a night is this much cheaper when the road is open for under 2.5 hours
