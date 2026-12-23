const recordControl = document.querySelector("#recordControl");
const recordHint = document.querySelector("#recordHint");

recordControl.addEventListener("click", () => {
  const spinning = recordControl.classList.toggle("is-spinning");
  recordControl.setAttribute("aria-pressed", String(spinning));
  recordControl.setAttribute("aria-label", spinning ? "Stop the record" : "Spin the record");
  recordHint.textContent = spinning ? "Pause record" : "Play record";
});
