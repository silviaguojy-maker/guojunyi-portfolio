const projects = [
  {
    title: "FIRST IN SHANGHAI",
    meta: "KEY VISUAL DESIGN/ VISUAL IDENTITY/ DIGITAL COMMUNICATION",
    layout: "horizontal",
    images: [
      {
        src: "assets/projects/pic/first-in-shanghai-pic1.jpg",
        alt: "First in Shanghai project image 1",
        width: 383,
        height: 224,
      },
      {
        src: "assets/projects/pic/first-in-shanghai-pic2.jpg",
        alt: "First in Shanghai project image 2",
        width: 363,
        height: 204,
      },
    ],
  },
  {
    title: "BRIGHT DAIRY – SHANGHAI BY YOUR SIDE",
    meta: "KEY VISUAL DESIGN/ PACKAGING DESIGN",
    layout: "vertical",
    images: [
      {
        src: "assets/projects/pic/bright-dairy-pic1.jpg",
        alt: "Bright Dairy project image 1",
        width: 254,
        height: 380,
      },
      {
        src: "assets/projects/pic/bright-dairy-pic2.jpg",
        alt: "Bright Dairy project image 2",
        width: 234,
        height: 360,
      },
    ],
  },
  {
    title: "SHANGHAI SUMMER 2025",
    meta: "CAMPAIGN ASSETS/ UI DESIGN/ PROJECT COORDINATOR",
    layout: "horizontal",
    images: [
      {
        src: "assets/projects/pic/shanghai-summer-pic1.jpg",
        alt: "Shanghai Summer 2025 project image 1",
        width: 383,
        height: 224,
      },
      {
        src: "assets/projects/pic/shanghai-summer-pic2.jpg",
        alt: "Shanghai Summer 2025 project image 2",
        width: 363,
        height: 204,
      },
    ],
  },
  {
    title: "WESTBUND ART & DESIGN",
    meta: "KEY VISUAL DESIGN/ UI DESIGN/ EDITORIAL DESIGN/ COLLATERAL DESIGN/ DIGITAL COMMUNICATION",
    layout: "vertical",
    images: [
      {
        src: "assets/projects/pic/westbund-pic1.jpg",
        alt: "Westbund Art & Design project image 1",
        width: 254,
        height: 380,
      },
      {
        src: "assets/projects/pic/westbund-pic2(1).jpg",
        alt: "Westbund Art & Design project image 2",
        width: 234,
        height: 360,
      },
    ],
  },
  {
    title: "WDCC2024/2025",
    meta: "SOCIAL MEDIA DESIGN/ EDITORIAL DESIGN/ VISUAL SYSTEM EXTENSION",
    layout: "horizontal",
    images: [
      {
        src: "assets/projects/pic/wdcc-pic1.jpg",
        alt: "WDCC 2024 2025 project image 1",
        width: 383,
        height: 224,
      },
      {
        src: "assets/projects/pic/WDCC-pic2(1).jpg",
        alt: "WDCC 2024 2025 project image 2",
        width: 363,
        height: 204,
      },
    ],
  },
  {
    title: "ZERO WASTE ZHUYUAN",
    meta: "EXHIBITION DESIGN / VISUAL IDENTITY",
    layout: "vertical",
    images: [
      {
        src: "assets/projects/pic/zero-pic2.jpg",
        alt: "Zero Waste Zhuyuan project image 1",
        width: 260,
        height: 386,
      },
      {
        src: "assets/projects/pic/zero-pic1.jpg",
        alt: "Zero Waste Zhuyuan project image 2",
        width: 234,
        height: 360,
      },
    ],
  },
];

const gallery = document.querySelector(".projects-gallery");
const title = document.querySelector("#project-title");
const meta = document.querySelector("#project-meta");
const info = document.querySelector(".project-info");
let activeIndex = 0;
let fadeTimer;

function setProject(index) {
  if (index === activeIndex) return;
  activeIndex = index;
  window.clearTimeout(fadeTimer);
  info.classList.add("is-changing");
  fadeTimer = window.setTimeout(() => {
    title.textContent = projects[index].title;
    meta.textContent = projects[index].meta;
    info.classList.remove("is-changing");
  }, 180);
}

function createProjectCard(project, index) {
  const defaultImage = project.images[0];
  const button = document.createElement("button");
  button.className = `project-card is-${project.layout}`;
  button.type = "button";
  button.setAttribute("aria-label", project.title);
  button.style.setProperty("--project-ratio", `${defaultImage.width} / ${defaultImage.height}`);
  button.addEventListener("pointerenter", () => {
    button.classList.add("is-hovered");
    setProject(index);
  });
  button.addEventListener("pointerleave", () => {
    button.classList.remove("is-hovered");
  });
  button.addEventListener("focus", () => {
    button.classList.add("is-hovered");
    setProject(index);
  });
  button.addEventListener("blur", () => {
    button.classList.remove("is-hovered");
  });
  button.addEventListener("click", () => {
    if (index === 0) {
      window.location.href = "first-in-shanghai.html";
    } else if (index === 1) {
      window.location.href = "bright-dairy.html";
    } else if (index === 2) {
      window.location.href = "shanghai-summer.html";
    } else if (index === 3) {
      window.location.href = "westbund.html";
    } else if (index === 4) {
      window.location.href = "wdcc.html";
    } else if (index === 5) {
      window.location.href = "zero-waste-zhuyuan.html";
    }
  });

  project.images.forEach((projectImage, imageIndex) => {
    const image = document.createElement("img");
    image.className = imageIndex === 0 ? "default-img" : "hover-img";
    image.src = projectImage.src;
    image.alt = projectImage.alt;
    image.width = projectImage.width;
    image.height = projectImage.height;
    image.loading = index === 0 && imageIndex === 0 ? "eager" : "lazy";
    image.decoding = "async";
    button.append(image);
  });

  return button;
}

projects.forEach((project, index) => {
  gallery.append(createProjectCard(project, index));
});

title.textContent = projects[0].title;
meta.textContent = projects[0].meta;
