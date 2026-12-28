// The booking slip. Nothing leaves the page.
const $ = s => document.querySelector(s);

export function booking() {
  const form = $("#book"), mail = $("#mail"), wrong = $("#mail-no"), done = $("#done"); let people = 1;
  const course = () => form.querySelector("[name=course]:checked"), row = () => course().closest(".c").dataset;
  const count = () => {
    const { price, left, days } = row(), room = Math.min(+left, 6); people = Math.min(people, room);
    $("#chosen").textContent = course().value; $("#people").textContent = people; $("#less").disabled = people <= 1; $("#more").disabled = people >= room;
    $("#limit").textContent = people >= +left ? `That is every place left on this course.` : "";
    $("#sum").textContent = `€${people * (+price + ($("#kit").checked ? 18 * days : 0))}`;
  };
  $("#less").onclick = () => { people--; count(); }; $("#more").onclick = () => { people++; count(); };
  form.addEventListener("change", count); count();
  const say = t => { wrong.textContent = t; mail.toggleAttribute("aria-invalid", !!t); if (t) mail.setAttribute("aria-invalid", "true"); };
  mail.addEventListener("input", () => wrong.textContent && say(""));
  form.addEventListener("submit", e => {
    e.preventDefault(); const v = mail.value.trim();
    if (!v) { say("Write your email, so we could answer you."); return mail.focus(); }
    if (!/^\S+@\S+\.\S+$/.test(v)) { say("This email is not complete. It needs an @ and an ending, like name@example.com."); return mail.focus(); }
    say(""); const kit = $("#kit").checked;
    done.innerHTML = `<h3>This is where your place would be booked</h3><p></p><p>Nothing was sent. The school is an example, so there is no bus to catch.</p><button type="button" class="quiet">Change it</button>`;
    done.querySelector("p").textContent = `${course().value}. ${people === 1 ? "One person" : `${people} people`}, ${$("#sum").textContent}${kit ? ", with a transceiver, a shovel and a probe for each" : ""}.`;
    form.classList.add("sent"); done.hidden = false; done.focus({ preventScroll: true }); done.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    done.querySelector("button").onclick = () => { done.hidden = true; form.classList.remove("sent"); course().focus(); };
  });
}
