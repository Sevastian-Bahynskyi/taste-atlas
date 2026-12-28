// The page is the only place where runners are written down. This reads them from it.
export const days = [...document.querySelectorAll(".day")].map((el) => ({
  el, id: el.id, ...el.dataset,
  runners: [...el.querySelectorAll(".runners li")].map((li, i) => {
    const [body, pattern, mark, sleeve, cap] = li.dataset.silk.split(" "), n = i + 1;
    return {
      li, number: n, name: li.querySelector(".name").textContent, finish: +li.dataset.finish, by: li.dataset.by,
      silk: { body, pattern, mark, sleeve, cap, white: "#fff", cloth: [body, mark, cap].find((c) => c !== "#ffffff"), font: '"Rail Numbers", "Arial Black", sans-serif' },
      phase: ((n * 7) % 11) / 11,                                                     // nobody runs in step
      build: { neck: ((n * 5) % 7) - 3, nose: ((n * 3) % 9) - 4, tail: ((n * 4) % 11) - 5 },
    };
  }),
}));
