// <form data-form> with ordinary required / type / pattern attributes. Errors appear after a field is left, vanish as soon as
// it is right, and are listed on top after a failed submit. Your own words: data-missing="…" and data-wrong="…" on the input.
// Send it yourself: import mount from "./form.js"; mount(form, { send: async (data) => fetch(…) }) where a rejection means "failed".
// Without `send` the browser submits the form normally.
import { listen } from "./env.js";
import { busy } from "./button.js";

const message = (input) => {
  if (input.validity.valid) return "";
  return (input.validity.valueMissing ? input.dataset.missing : input.dataset.wrong) || input.validationMessage;
};

function show(input) {
  const text = message(input), field = input.closest(".field, .check"), id = `${input.id}-error`;
  let slot = document.getElementById(id);
  if (!slot) { slot = Object.assign(document.createElement("p"), { id, className: "field-error" }); field.append(slot); }
  slot.textContent = text;
  text ? input.setAttribute("aria-invalid", "true") : input.removeAttribute("aria-invalid");
  const described = new Set((input.getAttribute("aria-describedby") ?? "").split(" ").filter(Boolean));
  text ? described.add(id) : described.delete(id);
  input.setAttribute("aria-describedby", [...described].join(" "));
  return !text;
}

function stepper(el) {
  const { on, off } = listen();
  const input = el.querySelector("input"), [less, more] = el.querySelectorAll("button");
  const limits = () => { less.disabled = Number(input.value) <= Number(input.min); more.disabled = Number(input.value) >= Number(input.max); };
  const step = (way) => { way < 0 ? input.stepDown() : input.stepUp(); input.dispatchEvent(new Event("input", { bubbles: true })); };
  on(less, "click", () => step(-1));
  on(more, "click", () => step(1));
  on(input, "input", limits);
  limits();
  return { destroy: off };
}

export default function mount(form, { send, keep = form.id } = {}) {
  if (form.matches("[data-stepper]")) return stepper(form);
  const { on, off } = listen();
  const inputs = () => [...form.elements].filter((el) => el.willValidate && el.id && el.type !== "submit");
  const secret = 'input[type="password"], input[autocomplete^="cc-"], input[type="file"], input[autocomplete="one-time-code"]';
  form.noValidate = true;                                    // ours speak more clearly; without JS the browser's still work

  // a reload or a crash does not lose what was typed (never passwords or cards)
  const key = `draft:${location.pathname}:${keep}`;
  const save = () => { try { sessionStorage.setItem(key, JSON.stringify([...form.elements].filter((el) => el.name && !el.matches(secret) && (!/radio|checkbox/.test(el.type) || el.checked)).map((el) => [el.name, el.value]))); } catch {} };
  try {
    for (const [name, value] of JSON.parse(sessionStorage.getItem(key)) ?? []) {
      const el = form.elements[name];
      if (el instanceof RadioNodeList) el.value = value; else if (el?.type === "checkbox") el.checked = true; else if (el && el.type !== "file") el.value = value;
    }
  } catch {}

  on(form, "focusout", ({ target }) => { if (target.willValidate && target.id && (target.value || target.hasAttribute("aria-invalid"))) show(target); });
  on(form, "input", ({ target }) => { if (target.getAttribute("aria-invalid")) show(target); if (keep) save(); });
  on(form, "submit", async (event) => {
    const button = event.submitter ?? form.querySelector('[type="submit"], button:not([type])');
    if (button?.getAttribute("aria-busy") === "true") return event.preventDefault();     // a second tap never sends twice
    const wrong = inputs().filter((input) => !show(input));
    form.querySelector(".form-summary")?.remove();
    if (wrong.length) {
      event.preventDefault();
      if (wrong.length > 1) summary(`${wrong.length} things to fix`, wrong); else wrong[0].focus();
      button?.classList.add("shake");
      button?.addEventListener("animationend", () => button.classList.remove("shake"), { once: true });
      return;
    }
    if (!send) return;
    event.preventDefault();
    try {
      await busy(button, send(new FormData(form), form), { done: form.dataset.done ?? "Sent" });
      try { sessionStorage.removeItem(key); } catch {}
      form.dispatchEvent(new CustomEvent("sent", { bubbles: true }));
    } catch (error) {
      summary(error?.message || "That did not go through. Nothing you typed is lost, please try again.");
    }
  });

  function summary(title, wrong = []) {
    form.querySelector(".form-summary")?.remove();
    const box = Object.assign(document.createElement("div"), { className: "form-summary", tabIndex: -1, role: "alert" });
    box.append(Object.assign(document.createElement("p"), { textContent: title }));
    if (wrong.length) {
      const list = document.createElement("ul");
      for (const input of wrong) {
        const link = Object.assign(document.createElement("a"), { href: `#${input.id}`, textContent: message(input) });
        link.onclick = (e) => { e.preventDefault(); input.focus(); };
        list.append(document.createElement("li"));
        list.lastChild.append(link);
      }
      box.append(list);
    }
    (form.querySelector("[data-summary]") ?? form).prepend(box); // a long form can say where, close to the fields
    box.focus();
  }
  return { destroy: off };
}
