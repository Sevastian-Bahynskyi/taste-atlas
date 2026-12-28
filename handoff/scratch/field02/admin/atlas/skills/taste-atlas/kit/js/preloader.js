// <div class="preloader" data-preloader><p>Tolsay Line</p><progress class="progress" max="1"></progress></div>
// Counts what is really loading: web fonts, images marked data-first, and any promises passed as `wait` (a 3D scene, say).
// CSS shows it only to people who wait longer than 400 ms and removes it after 6 s whatever happens. Once per visit; put this in <head>:
//   <script>try{sessionStorage.seen?document.documentElement.dataset.visited="":sessionStorage.seen=1}catch{}</script>
import { clamp } from "./env.js";

export default function mount(el, { wait = [], atMost = 5000 } = {}) {
  const bar = el.querySelector("progress"), images = [...document.querySelectorAll("img[data-first]")];
  const jobs = [document.fonts.ready, ...images.map((img) => img.decode().catch(() => {})), ...wait.map((job) => Promise.resolve(job).catch(() => {}))];
  let done = 0;
  const finish = () => { el.dataset.done = ""; el.inert = true; setTimeout(() => el.remove(), 1200); document.dispatchEvent(new Event("loaded")); };
  jobs.forEach((job) => job.then(() => { done++; if (bar) bar.value = clamp(0, done / jobs.length, 1); }));
  const ready = Promise.race([Promise.all(jobs), new Promise((late) => setTimeout(late, atMost))]).then(finish);
  return { ready, destroy: () => el.remove() };
}
