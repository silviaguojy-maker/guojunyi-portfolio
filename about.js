const firstLine = "CIAO~";
const secondLine = "THIS IS GUO JUNYI.";
const firstTarget = document.querySelector("#type-line-one");
const secondTarget = document.querySelector("#type-line-two");
const cursor = document.querySelector(".type-cursor");

const wait = (duration) => new Promise((resolve) => window.setTimeout(resolve, duration));

async function typeText(target, text, speed = 72) {
  for (let index = 0; index < text.length; index += 1) {
    target.textContent += text[index];
    await wait(speed + Math.random() * 34);
  }
}

async function runTypewriter() {
  if (!firstTarget || !secondTarget) return;
  await wait(420);
  firstTarget.after(cursor);
  await typeText(firstTarget, firstLine, 78);
  await wait(250);
  secondTarget.after(cursor);
  await typeText(secondTarget, secondLine, 62);
  cursor?.classList.add("is-finished");
}

runTypewriter();
