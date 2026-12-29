// Every orange number opens to show where it came from.
document.documentElement.classList.add("js");
for (const d of document.querySelectorAll(".dots")) {
  const n = +d.dataset.of, on = +d.dataset.on, one = on === 1 ? 52 : -1;      // a single dot sits inside the grid, where you have to look for it
  d.innerHTML = Array.from({ length: n }, (_, k) => `<i style="--k:${k}"${(one < 0 ? k < on : k === one) ? ' class="on"' : ""}></i>`).join("");
}
for (const b of document.querySelectorAll(".n")) b.onclick = () => {
  const open = b.getAttribute("aria-expanded") !== "true";
  b.setAttribute("aria-expanded", open);
  document.getElementById(b.getAttribute("aria-controls")).classList.toggle("open", open);
};
setTimeout(() => document.querySelector(".n").click(), 0);                    // the first one starts open, as an example
