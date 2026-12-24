export const households = ["Ingrid Moen", "Tariq Lund", "You", "Berit Aasen", "Jonas Vik"];

export type Trip = { id: number; who: string; where: string; when: string; litres: number };
export const trips: Trip[] = [
  { id: 1, who: "Ingrid Moen", where: "Round Svartholmen", when: "Sunday, 3 h 20", litres: 11 },
  { id: 2, who: "Tariq Lund", where: "Prawn traps off Eidvika", when: "Friday, 1 h 45", litres: 6 },
  { id: 3, who: "Berit Aasen", where: "Overnight at Kalvøya", when: "12 to 13 July", litres: 24 },
  { id: 4, who: "You", where: "Picked up Mum at the ferry", when: "9 July, 50 min", litres: 4 },
  { id: 5, who: "Jonas Vik", where: "Engine test after new impeller", when: "6 July, 30 min", litres: 2 },
];

export const costs = {
  July: { share: "1,184 kr", lines: [["Diesel, 80 L", "Tariq paid", "1,720 kr"], ["Impeller and gasket", "Jonas paid", "640 kr"], ["Berth 14, July", "Shared account", "3,560 kr"]] },
  June: { share: "2,040 kr", lines: [["Hull paint, two tins", "Berit paid", "2,390 kr"], ["Berth 14, June", "Shared account", "3,560 kr"], ["Lift out and in", "You paid", "4,250 kr"]] },
  Season: { share: "6,318 kr", lines: [["Berth 14", "May to July", "10,680 kr"], ["Work and parts", "9 receipts", "14,470 kr"], ["Diesel", "310 L", "6,440 kr"]] },
} as const;

export const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
