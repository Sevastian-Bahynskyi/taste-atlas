// The first screen arrives alone and the sections follow. Whoever wants to go to a section waits for `whole`: until every
// section stands on the page, places further down still move. hurry() asks for them now.
let done; export const whole = new Promise((r) => { done = r; });
export const page = { hurry() {}, isWhole: false };
export const nowWhole = () => { page.isWhole = true; done(); };
