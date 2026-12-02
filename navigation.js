const NAVIGATION_HTML = `
  <button
    class="menu-toggle"
    id="menuToggle"
    type="button"
    aria-label="Open portfolio index"
    aria-controls="siteMenu"
    aria-expanded="false"
  >
    <span></span><span></span><span></span>
  </button>

  <aside class="site-menu" id="siteMenu" aria-hidden="true">
    <div class="site-menu__meta">
      <span>INDEX</span>
      <a href="index.html">HOME</a>
    </div>

    <nav class="site-menu__nav" aria-label="Portfolio index">
      <a class="menu-heading" href="about.html">
        <span class="menu-heading__number">01</span><span>About</span>
      </a>

      <div class="menu-group">
        <a class="menu-heading" href="research.html" aria-expanded="false">
          <span class="menu-heading__number">02</span><span>Research</span>
        </a>
        <div class="menu-subnav">
          <a href="controllable-piano-generation.html">Controllable Piano Generation</a>
          <div class="menu-subnav menu-subnav--nested">
            <a href="dataset.html">Dataset</a>
            <a href="training.html">Training</a>
            <a href="evaluation.html">Evaluation</a>
          </div>
          <a href="knowledge-atlas.html">Knowledge Atlas</a>
        </div>
      </div>

      <div class="menu-group">
        <a class="menu-heading" href="projects.html" aria-expanded="false">
          <span class="menu-heading__number">03</span><span>Project</span>
        </a>
        <div class="menu-subnav">
          <a href="four-part-bach-chorale-harmonization.html">Four-Part Bach Chorale Harmonization</a>
          <a href="musicboxed.html">MusicBoxed</a>
          <a href="clothing-fit-prediction.html">Clothing Fit Prediction</a>
          <a href="math-racing-game.html">Math Racing Game</a>
          <a href="spam-signals.html">Spam Signals</a>
        </div>
      </div>

      <div class="menu-group">
        <a class="menu-heading" href="websites.html" aria-expanded="false">
          <span class="menu-heading__number">04</span><span>Website</span>
        </a>
        <div class="menu-subnav">
          <a href="parable-of-the-polygons.html">Parable of the Polygons</a>
          <a href="socal-surf-watch.html">SoCal Surf Watch</a>
        </div>
      </div>

      <a class="menu-heading" href="music.html">
        <span class="menu-heading__number">05</span><span>Music</span>
      </a>
    </nav>
  </aside>
`;

document.body.insertAdjacentHTML("afterbegin", NAVIGATION_HTML);

const menuToggle = document.querySelector("#menuToggle");
const siteMenu = document.querySelector("#siteMenu");
const menuLinks = [...siteMenu.querySelectorAll("a")];
const menuGroups = [...siteMenu.querySelectorAll(".menu-group")];
const pageMain = document.querySelector("main");
const hoverPointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const currentFile = window.location.pathname.split("/").pop() || "index.html";

menuLinks.forEach((link) => {
  const linkFile = new URL(link.href).pathname.split("/").pop() || "index.html";
  if (linkFile === currentFile) link.setAttribute("aria-current", "page");
});

function setMenuGroupExpanded(group, expanded) {
  group.classList.toggle("is-expanded", expanded);
  group.querySelector(":scope > .menu-heading").setAttribute("aria-expanded", String(expanded));
}

function setMenuOpen(open) {
  document.body.classList.toggle("menu-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close portfolio index" : "Open portfolio index");
  siteMenu.setAttribute("aria-hidden", String(!open));
  pageMain.toggleAttribute("inert", open);

  if (open) {
    siteMenu.querySelector(".site-menu__nav a").focus({ preventScroll: true });
  } else if (siteMenu.contains(document.activeElement)) {
    menuToggle.focus({ preventScroll: true });
  }

  if (!open) menuGroups.forEach((group) => setMenuGroupExpanded(group, false));
}

menuToggle.addEventListener("click", () => {
  setMenuOpen(!document.body.classList.contains("menu-open"));
});

menuGroups.forEach((group) => {
  const heading = group.querySelector(":scope > .menu-heading");

  group.addEventListener("pointerenter", () => {
    if (hoverPointer.matches) setMenuGroupExpanded(group, true);
  });

  group.addEventListener("pointerleave", () => {
    if (hoverPointer.matches && !group.contains(document.activeElement)) {
      setMenuGroupExpanded(group, false);
    }
  });

  group.addEventListener("focusin", () => setMenuGroupExpanded(group, true));
  group.addEventListener("focusout", (event) => {
    if (!group.contains(event.relatedTarget) && !group.matches(":hover")) {
      setMenuGroupExpanded(group, false);
    }
  });

  heading.addEventListener("click", (event) => {
    if (!hoverPointer.matches && !group.classList.contains("is-expanded")) {
      event.preventDefault();
      menuGroups.forEach((otherGroup) => setMenuGroupExpanded(otherGroup, otherGroup === group));
    }
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && document.body.classList.contains("menu-open")) {
    setMenuOpen(false);
  }
});
