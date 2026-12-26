// A jockey's jacket and cap on a peg, in a box of 100 × 112. The same patterns as on the course.
const P = (d) => new Path2D(d);
const JACKET = P("M37 27C30 29 24 31 19 35C12 48 6 64 3 80L17 86C20 75 23 66 27 59C28 72 27 88 25 104C40 109 60 109 75 104C73 88 72 72 73 59C77 66 80 75 83 86L97 80C94 64 88 48 81 35C76 31 70 29 63 27C56 33 44 33 37 27Z");
const BODY = P("M37 27L28 30C26 40 27 50 27 59C28 72 27 88 25 104C40 109 60 109 75 104C73 88 72 72 73 59C73 50 74 40 72 30L63 27C56 33 44 33 37 27Z");
const CAP = P("M31 19C31 7 40 2 50 2C61 2 68 8 69 17C76 17 80 19 82 22C74 24 60 24 31 23Z");
const box = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`, dot = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const MARKS = {
  plain: "", hoops: box(20, 38, 60, 13) + box(20, 64, 60, 13) + box(20, 90, 60, 13), halves: box(50, 20, 40, 100), stripes: box(43, 20, 14, 100),
  sash: "M20 34L34 24L82 92L82 112L70 112Z", chevron: "M20 44L50 68L80 44L80 64L50 88L20 64Z",
  spots: dot(38, 44, 6) + dot(61, 48, 6) + dot(47, 63, 6) + dot(65, 74, 6) + dot(36, 81, 6) + dot(54, 93, 6), diamond: "M50 38L70 65L50 92L30 65Z",
};
export function jacket(g, silk, ink, ground) {
  const fill = (p, c) => { g.fillStyle = c; g.fill(p); };
  g.lineJoin = "round"; g.lineWidth = 3; g.strokeStyle = ground;
  fill(JACKET, silk.sleeve); g.stroke(BODY); fill(BODY, silk.body);
  g.save(); g.clip(BODY); fill(P(MARKS[silk.pattern]), silk.mark); g.restore();
  g.lineWidth = 2.2; g.strokeStyle = ink; g.stroke(P("M50 32V105")); g.stroke(P("M37 27C44 35 56 35 63 27"));
  fill(CAP, silk.cap); fill(P("M31 19.5C48 20 60 18 69 17L69 20C60 21.5 46 22.5 31 23Z"), ink);
}
