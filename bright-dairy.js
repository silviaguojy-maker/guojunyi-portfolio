const body = document.body;
const root = document.documentElement;
const opening = document.querySelector(".project-opening");
const detailPage = document.querySelector(".project-detail-page");

let hasEntered = false;
const openingDuration = 2400;

function enterProject() {
  if (hasEntered) return;
  hasEntered = true;
  root.classList.remove("is-intro-active");
  root.classList.add("is-project-entered");
  body.classList.remove("is-intro-active");
  body.classList.add("is-project-entered");
  body.style.overflowY = "auto";

  window.setTimeout(() => {
    opening?.remove();
  }, 900);
}

opening?.addEventListener("click", enterProject);
window.setTimeout(enterProject, openingDuration);

window.addEventListener("load", () => {
  detailPage?.classList.add("is-loaded");
});
