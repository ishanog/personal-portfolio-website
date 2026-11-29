document.addEventListener("DOMContentLoaded", () => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const root = document.documentElement;
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pad = number => String(number).padStart(2, "0");

  // Storage is only a convenience; private windows and blocked site data may throw.
  const store = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); return true; } catch { return false; /* lasts for this visit only */ } }
  };

  function scrollToSection(selector) {
    $(selector)?.scrollIntoView({ behavior: motionQuery.matches ? "auto" : "smooth" });
  }

  /* ---------- Appearance: accent + ambient glow ---------- */
  const accents = ["blue", "violet", "mint", "amber"];
  function setAccent(name) {
    root.dataset.accent = name;
    store.set("portfolio-accent", name);
  }
  function setAmbient(on) {
    root.classList.toggle("no-ambient", !on);
    store.set("portfolio-ambient", on ? "on" : "off");
  }
  const savedAccent = store.get("portfolio-accent");
  if (accents.includes(savedAccent)) root.dataset.accent = savedAccent;
  root.classList.toggle("no-ambient", store.get("portfolio-ambient") === "off");

  /* ---------- Preloader ---------- */
  const preloader = $("#preloader");
  function startPreloader() {
    if (!preloader) return root.classList.remove("is-loading");
    const bar = $("#preloaderBar");
    const count = $("#preloaderCount");
    const label = $("#preloaderText");
    const steps = [[0, "loading assets"], [35, "mounting projects"], [75, "almost there"], [100, "ready"]];
    const minimum = motionQuery.matches ? 350 : 1300;
    const began = performance.now();
    let loaded = document.readyState === "complete";
    let finished = false;
    window.addEventListener("load", () => { loaded = true; }, { once: true });

    function finish() {
      if (finished) return;
      finished = true;
      preloader.classList.add("is-done");
      root.classList.remove("is-loading");
      setTimeout(() => preloader.remove(), 800);
    }

    function tick(now) {
      if (finished) return;
      const timed = Math.min(Math.max(now - began, 0) / minimum, 1);
      const eased = 1 - Math.pow(1 - timed, 3);
      // The bar waits at 90% until the page has really finished loading.
      const value = loaded ? eased : Math.min(eased, 0.9);
      const percent = Math.round(value * 100);
      bar.style.transform = `scaleX(${value})`;
      count.textContent = `${String(percent).padStart(3, "0")}%`;
      label.textContent = steps.filter(([from]) => percent >= from).at(-1)[1];
      if (value >= 1) setTimeout(finish, 200);
      else requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    setTimeout(finish, 9000); // never trap a visitor behind the loader if something hangs
  }
  startPreloader();

  /* ---------- Mobile navigation ---------- */
  const menuToggle = $(".menu-toggle");
  const navLinks = $(".nav-links");
  function setMenu(open) {
    navLinks.classList.toggle("open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
  }
  menuToggle.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
  navLinks.addEventListener("click", event => { if (event.target.closest("a")) setMenu(false); });
  document.addEventListener("click", event => { if (!event.target.closest(".navbar")) setMenu(false); });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !navLinks.classList.contains("open")) return;
    setMenu(false);
    menuToggle.focus();
  });
  window.matchMedia("(min-width: 621px)").addEventListener("change", () => setMenu(false));

  /* ---------- About tabs ---------- */
  const tabButtons = $$(".tab-btn");
  function activateTab(button) {
    tabButtons.forEach(tab => {
      const active = tab === button;
      const panel = document.getElementById(tab.dataset.tab);
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      panel.classList.toggle("active", active);
      panel.hidden = !active;
    });
  }
  tabButtons.forEach((button, index) => {
    button.addEventListener("click", () => activateTab(button));
    button.addEventListener("keydown", event => {
      const last = tabButtons.length - 1;
      const target = {
        ArrowRight: index === last ? 0 : index + 1,
        ArrowLeft: index === 0 ? last : index - 1,
        Home: 0,
        End: last
      }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      activateTab(tabButtons[target]);
      tabButtons[target].focus();
    });
  });

  /* ---------- Skill explanations ---------- */
  const skillNotes = {
    html: ["HTML5", "Building semantic, accessible page structures for web experiences like BeanFlow."],
    css: ["CSS3", "Creating responsive layouts, design systems, and polished visual details without a CSS framework."],
    js: ["JavaScript", "Adding practical interactions such as filtering, form handling, and dynamic UI behavior."],
    php: ["PHP", "Powering server-side flows and application logic for projects such as BeanFlow and event booking."],
    mysql: ["MySQL", "Organizing application data for products, bookings, accounts, and admin workflows."],
    rn: ["React Native", "Exploring cross-platform mobile experiences, including the Dual Calendar & Holiday Tracker."],
    figma: ["Figma", "Moving from rough wireframes to considered layouts and reusable interface patterns."],
    git: ["Git & GitHub", "Tracking changes, keeping project work organized, and publishing web builds."],
    c: ["C Programming", "Strengthening programming fundamentals, structured logic, and problem-solving habits."]
  };
  const skillButtons = $$(".skill-tag");
  const skillTitle = $("#skillDetail strong");
  const skillText = $("#skillDetail p");
  skillButtons.forEach(button => button.addEventListener("click", () => {
    const note = skillNotes[button.dataset.skill];
    if (!note) return;
    skillButtons.forEach(tag => {
      tag.classList.toggle("active", tag === button);
      tag.setAttribute("aria-pressed", String(tag === button));
    });
    [skillTitle.textContent, skillText.textContent] = note;
  }));

  /* ---------- Project data ---------- */
  const categories = {
    web: { badge: "WEB APP", eyebrow: "WEB PROJECT" },
    mobile: { badge: "MOBILE", eyebrow: "MOBILE PROJECT" },
    concept: { badge: "CONCEPT", eyebrow: "CONCEPT" }
  };
  const builtIn = {
    beanflow: {
      category: "web",
      eyebrow: "01 / E-COMMERCE · WEB APP",
      title: "BeanFlow",
      subtitle: "E-Commerce",
      description: "A specialty coffee retail platform focused on a clear shopping journey. It features multi-currency pricing, dynamic cart management, user authentication, and an admin inventory panel.",
      role: "Web application · Shopping experience",
      tech: "HTML, CSS, JavaScript, PHP, MySQL",
      demo: "https://ishanog.github.io/coffee/",
      aliases: ["beanflow", "coffee", "1", "01"]
    },
    events: {
      category: "web",
      eyebrow: "02 / RESERVATIONS · WEB APP",
      title: "Event Ticket",
      subtitle: "Booking System",
      description: "An end-to-end event reservation web application with category filtering, booking management, and administrative controls. A project centered on connecting discovery with a manageable booking flow.",
      role: "Web application · Booking workflow",
      tech: "HTML, CSS, PHP, MySQL",
      contactLabel: "Discuss this project ↗",
      aliases: ["events", "event", "ticket", "booking", "2", "02"]
    },
    calendar: {
      category: "mobile",
      eyebrow: "03 / PRODUCTIVITY · MOBILE",
      title: "Dual Calendar",
      subtitle: "& Holiday Tracker",
      description: "A cross-platform mobile app concept that brings Bikram Sambat (BS) and Gregorian (AD) dates together, with offline holiday tracking for quick reference.",
      role: "Mobile utility · Date & holiday tracking",
      tech: "React Native, TypeScript",
      contactLabel: "Ask for project details ↗",
      aliases: ["calendar", "holiday", "dual", "3", "03"]
    },
    finance: {
      category: "concept",
      eyebrow: "04 / PERSONAL FINANCE · CONCEPT",
      title: "Personal Finance",
      subtitle: "Tracker",
      description: "An optional concept for a lightweight personal finance dashboard: track spending, organize budgets, and make everyday money habits easier to understand. Presented as a concept rather than a released product.",
      role: "Product concept · Dashboard UI",
      tech: "UI design, JavaScript",
      contactLabel: "Discuss the concept ↗",
      aliases: ["finance", "money", "tracker", "4", "04"]
    },
    moneyflow: {
      category: "mobile",
      eyebrow: "05 / PERSONAL FINANCE · MOBILE",
      title: "MoneyFlow",
      subtitle: "Finance App",
      description: "MoneyFlow is a mobile finance tracker app.",
      role: "Mobile app · Finance tracking",
      tech: "Mobile app",
      contactLabel: "Ask about MoneyFlow ↗",
      aliases: ["moneyflow", "5", "05"]
    }
  };

  // The cards written in index.html stay as pristine templates; every render starts from a fresh copy.
  const projectGrid = $("#projectGrid");
  const cardTemplates = new Map($$(".project-card", projectGrid).map(card => [card.dataset.project, card.cloneNode(true)]));
  cardTemplates.forEach((card, key) => {
    if (builtIn[key]) builtIn[key].shortDescription = $(".project-info p", card).textContent.replace(/\s+/g, " ").trim();
  });

  /* ---------- Saved edits (this browser only) ---------- */
  const PROJECT_STORAGE_KEY = "ishan-portfolio-project-manager-v1";
  const KEY_PATTERN = /^[a-z0-9-]{2,40}$/;
  const RESERVED_KEYS = ["all", "web", "mobile", "concept", "list"];
  const isRecord = value => Boolean(value) && typeof value === "object" && !Array.isArray(value);
  const emptyState = () => ({ overrides: {}, custom: {}, deleted: [] });

  // Main title plus the dim secondary title, for places that show one plain name.
  const nameOf = project => [project.title, project.subtitle].filter(Boolean).join(" ");

  function safeUrl(value) {
    try {
      const url = new URL(String(value || "").trim());
      return ["http:", "https:"].includes(url.protocol) ? url.href : "";
    } catch { return ""; }
  }

  // Saved and imported data is untrusted: keep only known fields, with safe links and images.
  function cleanProject(raw, key, base = {}) {
    const text = (field, limit) => (typeof raw[field] === "string" ? raw[field] : base[field] || "").trim().slice(0, limit);
    // Backups from the earlier editor stored a "links" list instead of separate URLs.
    const oldLinks = Array.isArray(raw.links) ? raw.links.filter(link => link && safeUrl(link.href)) : null;
    const oldUrl = github => oldLinks?.find(link => link.href.includes("github.com") === github)?.href || "";
    const url = (field, github) => safeUrl(typeof raw[field] === "string" ? raw[field] : oldLinks ? oldUrl(github) : base[field]);
    const image = typeof raw.image === "string" ? raw.image : "";
    const category = Object.hasOwn(categories, raw.category) ? raw.category : base.category || "web";
    let title = text("title", 70) || "Untitled project";
    let subtitle = "";
    if (typeof raw.subtitle === "string") {
      subtitle = text("subtitle", 50);
    } else if (typeof raw.title === "string" && raw.title.trim()) {
      // Saves from before the secondary title held one combined name: its last word stays dim, as the card used to show.
      const words = title.split(" ");
      if (words.length > 1) subtitle = words.pop();
      title = words.join(" ");
    } else {
      subtitle = base.subtitle || "";
    }
    const aliases = [key, ...(base.aliases || []), ...(Array.isArray(raw.aliases) ? raw.aliases.filter(item => typeof item === "string") : [])];
    return {
      category,
      title,
      subtitle,
      eyebrow: text("eyebrow", 80),
      shortDescription: text("shortDescription", 180) || text("description", 180),
      description: text("description", 700),
      role: text("role", 100),
      tech: text("tech", 120),
      demo: url("demo", false),
      github: url("github", true),
      contactLabel: base.contactLabel || "Discuss this project ↗",
      image: /^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(image) ? image : "",
      aliases: [...new Set(aliases)]
    };
  }

  function cleanState(raw) {
    const state = emptyState();
    if (!isRecord(raw)) return state;
    [raw.overrides, raw.custom].forEach(group => {
      if (!isRecord(group)) return;
      Object.entries(group).forEach(([key, value]) => {
        if (!KEY_PATTERN.test(key) || RESERVED_KEYS.includes(key) || !isRecord(value)) return;
        const isBuiltIn = Object.hasOwn(builtIn, key);
        state[isBuiltIn ? "overrides" : "custom"][key] = cleanProject(value, key, isBuiltIn ? builtIn[key] : {});
      });
    });
    if (Array.isArray(raw.deleted)) state.deleted = raw.deleted.filter(key => Object.hasOwn(builtIn, key));
    return state;
  }

  function readState() {
    try { return cleanState(JSON.parse(store.get(PROJECT_STORAGE_KEY) || "null")); } catch { return emptyState(); }
  }

  let projectState = readState();
  let projects = {};
  let projectKeys = [];

  function buildProjects() {
    const merged = {};
    Object.entries(builtIn).forEach(([key, project]) => {
      if (projectState.deleted.includes(key)) return;
      merged[key] = projectState.overrides[key] || { shortDescription: "", demo: "", github: "", image: "", ...project };
    });
    projects = Object.assign(merged, projectState.custom);
    projectKeys = Object.keys(projects);
  }

  function element(tag, className, text = "") {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
  }

  function createCard(key) {
    const card = element("article", "project-card");
    card.dataset.project = key;
    const visual = element("div", "project-visual custom-visual");
    visual.setAttribute("aria-hidden", "true");
    visual.append(element("div", "visual-top"), element("span", "custom-mark", "✳"), element("span", "visual-bottom"));
    visual.firstChild.append(element("span", ""), element("span", "", "PROJECT PREVIEW ↗"));
    const info = element("div", "project-info");
    const meta = element("div", "project-meta");
    meta.append(element("span", ""), element("span", "project-type"));
    const footer = element("div", "project-footer");
    const view = element("button", "text-link view-project", "View details ");
    view.type = "button";
    view.setAttribute("aria-haspopup", "dialog");
    view.append(element("span", "", "↗"));
    footer.append(element("span", "tech-stack"), view);
    info.append(meta, element("h3", ""), element("p", ""), footer);
    card.append(visual, info);
    return card;
  }

  // Only changed fields are written, so edited built-in cards keep their original styling.
  function fillCard(card, key, project, number) {
    const base = cardTemplates.has(key) ? builtIn[key] : null;
    const changed = field => !base || (base[field] || "") !== project[field];
    card.dataset.category = project.category;
    if (changed("category")) {
      $(".project-type", card).textContent = categories[project.category].badge;
      $(".project-meta span", card).textContent = `${pad(number)} — ${categories[project.category].eyebrow}`;
    }
    if (changed("title") || changed("subtitle")) {
      const heading = $("h3", card);
      heading.textContent = project.title;
      if (project.subtitle) heading.append(" ", element("span", "", project.subtitle));
      $(".view-project", card).setAttribute("aria-label", `View details: ${nameOf(project)}`);
    }
    if (changed("shortDescription")) $(".project-info p", card).textContent = project.shortDescription;
    if (changed("tech")) $(".tech-stack", card).textContent = project.tech.split(",").map(item => item.trim()).filter(Boolean).join(" · ").toUpperCase();
    const visual = $(".project-visual", card);
    if (!base) {
      $(".visual-top span", card).textContent = `${project.title.toUpperCase()} / ${pad(number)}`;
      $(".visual-bottom", card).textContent = categories[project.category].badge;
    }
    if (project.image) {
      visual.style.backgroundImage = `url("${project.image}")`;
      visual.classList.add("has-project-image");
    }
  }

  /* ---------- Project filters: "all" is an unconditional reset ---------- */
  const filterButtons = $$(".filter-btn");
  const projectCount = $("#projectCount");
  let projectCards = [];
  let activeFilter = "all";
  const matches = (card, filter) => filter === "all" || card.dataset.category === filter;

  // Numbers follow the visible list, so every tab counts from 01 instead of keeping the position it has in "All".
  function renumberCards() {
    let number = 0;
    projectCards.forEach(card => {
      if (card.classList.contains("is-hidden")) return;
      number++;
      const label = $(".project-meta span", card);
      if (label) label.textContent = label.textContent.replace(/^\d+/, pad(number));
      const mark = $(".visual-top span", card);
      if (mark) mark.textContent = mark.textContent.replace(/(\/\s*)(\d+)\s*$/, (match, slash, digits) => slash + String(number).padStart(digits.length, "0"));
    });
  }

  function applyFilter(filter) {
    activeFilter = filterButtons.some(button => button.dataset.filter === filter) ? filter : "all";
    let visible = 0;
    projectCards.forEach(card => {
      const show = matches(card, activeFilter);
      card.classList.toggle("is-hidden", !show);
      if (show) visible++;
    });
    renumberCards();
    filterButtons.forEach(button => {
      const active = button.dataset.filter === activeFilter;
      $("span", button).textContent = pad(projectCards.filter(card => matches(card, button.dataset.filter)).length);
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    projectCount.textContent = `${pad(visible)} PROJECT${visible === 1 ? "" : "S"}`;
    $("#projectEmpty").hidden = visible > 0;
  }
  filterButtons.forEach(button => button.addEventListener("click", () => applyFilter(button.dataset.filter)));

  function renderProjects(filter = activeFilter) {
    buildProjects();
    projectCards = projectKeys.map((key, index) => {
      const isEdited = Boolean(projectState.overrides[key] || projectState.custom[key]);
      const card = cardTemplates.has(key) ? cardTemplates.get(key).cloneNode(true) : createCard(key);
      if (isEdited || !cardTemplates.has(key)) fillCard(card, key, projects[key], index + 1);
      return card;
    });
    projectGrid.replaceChildren(...projectCards);
    applyFilter(filter);
  }
  renderProjects("all");

  const findProject = query => (Object.hasOwn(projects, query) ? query : projectKeys.find(key => projects[key].aliases.includes(query)));
  const keyFromHash = () => projectKeys.find(key => location.hash === `#project-${key}`);

  /* ---------- Project details modal ---------- */
  const modal = $("#projectModal");
  const dialog = $(".project-modal", modal);
  const modalBody = $("#modalBody");
  const modalLinks = $("#modalLinks");
  const modalStatus = $("#modalStatus");
  const modalPosition = $("#modalPosition");
  const closeModalButton = $(".modal-close");
  const stepButtons = $$("[data-step]", modal);
  const background = $$("body > :not(.modal-backdrop):not(.preloader):not(script):not(dialog)");
  let currentKey = null;
  let returnFocus = null;

  // Previous/next walk through whatever the active filter is showing.
  const visibleKeys = () => projectCards.filter(card => !card.classList.contains("is-hidden")).map(card => card.dataset.project);

  function renderProject(key) {
    const project = projects[key];
    currentKey = key;
    const banner = $("#modalBanner");
    banner.hidden = !project.image;
    if (project.image) banner.src = project.image;
    else banner.removeAttribute("src");
    banner.alt = project.image ? `${nameOf(project)} banner` : "";
    const keys = visibleKeys();
    $("#modalEyebrow").textContent = project.eyebrow.replace(/^\d+/, pad(Math.max(keys.indexOf(key), 0) + 1));
    const modalTitle = $("#modalTitle");
    modalTitle.textContent = project.title;
    if (project.subtitle) modalTitle.append(" ", element("span", "modal-subtitle", project.subtitle));
    $("#modalDescription").textContent = project.description;
    $("#modalRole").textContent = project.role;
    $("#modalTech").textContent = project.tech;
    const links = [
      project.demo && { label: "Open live demo ↗", href: project.demo, external: true },
      project.github && { label: "View GitHub ↗", href: project.github, external: true }
    ].filter(Boolean);
    if (!links.length) links.push({ label: project.contactLabel || "Discuss this project ↗", href: "#contact" });
    modalLinks.replaceChildren(...links.map(link => {
      const anchor = document.createElement("a");
      anchor.textContent = link.label;
      anchor.href = link.href;
      if (link.external) {
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
      }
      return anchor;
    }));
    modalPosition.textContent = `${pad(keys.indexOf(key) + 1)} / ${pad(keys.length)}`;
    stepButtons.forEach(button => { button.disabled = keys.length < 2; });
    modalStatus.textContent = "";
  }

  function openProject(key, trigger) {
    if (!Object.hasOwn(projects, key)) return;
    if (!visibleKeys().includes(key)) applyFilter("all");
    if (modal.hidden) returnFocus = trigger || document.activeElement;
    renderProject(key);
    setMenu(false);
    modal.hidden = false;
    background.forEach(element => { element.inert = true; });
    root.classList.add("modal-open");
    dialog.scrollTop = 0;
    closeModalButton.focus();
  }

  function closeModal({ restoreFocus = true } = {}) {
    if (modal.hidden) return;
    modal.hidden = true;
    background.forEach(element => { element.inert = false; });
    root.classList.remove("modal-open");
    if (keyFromHash()) history.replaceState(null, "", location.pathname + location.search);
    if (restoreFocus) returnFocus?.focus({ preventScroll: true });
  }

  function stepProject(step) {
    const keys = visibleKeys();
    if (keys.length < 2) return;
    renderProject(keys[(keys.indexOf(currentKey) + step + keys.length) % keys.length]);
    if (keyFromHash()) history.replaceState(null, "", `#project-${currentKey}`);
    modalStatus.textContent = `${nameOf(projects[currentKey])}, project ${modalPosition.textContent.replace("/", "of")}`;
    if (!motionQuery.matches) {
      modalBody.animate(
        [{ opacity: 0, transform: `translateX(${step * 14}px)` }, { opacity: 1, transform: "none" }],
        { duration: 240, easing: "cubic-bezier(0.2, 0.75, 0.25, 1)" }
      );
    }
  }

  async function copyText(text, container = dialog) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback for insecure origins and older browsers. It must live inside the open dialog because the page is inert.
      const field = document.createElement("textarea");
      const focused = document.activeElement;
      field.value = text;
      field.className = "clipboard-field";
      field.readOnly = true;
      container.append(field);
      field.select();
      let copied = false;
      try { copied = document.execCommand("copy"); } catch { copied = false; }
      field.remove();
      focused?.focus({ preventScroll: true });
      return copied;
    }
  }

  const copyBuilders = {
    summary: (project) => `${nameOf(project)}\n${project.description}\nFocus: ${project.role}\nTechnologies: ${project.tech}`,
    link: () => `${location.href.split("#")[0]}#project-${currentKey}`
  };
  $$("[data-copy]", modal).forEach(button => button.addEventListener("click", async () => {
    const type = button.dataset.copy;
    const copied = await copyText(copyBuilders[type](projects[currentKey]));
    modalStatus.textContent = copied
      ? `✓ Project ${type} copied to your clipboard.${type === "link" && projectState.custom[currentKey] ? " It only works in this browser." : ""}`
      : "Copying is blocked in this browser.";
  }));

  projectGrid.addEventListener("click", event => {
    const card = event.target.closest(".project-card");
    if (!card || event.target.closest("a") || String(window.getSelection())) return;
    openProject(card.dataset.project, $(".view-project", card));
  });
  stepButtons.forEach(button => button.addEventListener("click", () => stepProject(Number(button.dataset.step))));
  closeModalButton.addEventListener("click", () => closeModal());

  // Close only when the press starts and ends on the backdrop, not after a text-selection drag.
  let pressedBackdrop = false;
  modal.addEventListener("pointerdown", event => { pressedBackdrop = event.target === modal; });
  modal.addEventListener("click", event => { if (event.target === modal && pressedBackdrop) closeModal(); });

  modalLinks.addEventListener("click", event => {
    if (event.target.closest("a")?.getAttribute("href") !== "#contact") return;
    const subject = $("#subject");
    if (!subject.value.trim()) subject.value = `About ${nameOf(projects[currentKey])}`;
    closeModal({ restoreFocus: false });
    $("#contact").focus({ preventScroll: true });
  });

  document.addEventListener("keydown", event => {
    if (modal.hidden || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey && event.key !== "Escape") return;
    if (event.key === "Escape") closeModal();
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      stepProject(event.key === "ArrowRight" ? 1 : -1);
    }
  });

  function openFromHash() {
    const key = keyFromHash();
    if (!key) return;
    $("#portfolio").scrollIntoView({ behavior: "auto" });
    openProject(key, $(`[data-project="${key}"] .view-project`, projectGrid));
  }
  window.addEventListener("hashchange", openFromHash);

  /* ---------- Interactive terminal ---------- */
  const terminalOutput = $("#terminalOutput");
  const terminalInput = $("#terminalInput");
  const terminalPrompt = $(".terminal-prompt", terminalOutput);
  const commandHistory = [];
  let historyIndex = 0;
  let draft = "";

  const green = text => ({ text, className: "terminal-green" });
  const blue = text => ({ text, className: "terminal-blue" });

  // Every line is built from text nodes, so typed input is never parsed as HTML.
  function print(parts, className = "") {
    const line = document.createElement("p");
    line.className = className;
    [].concat(parts).forEach(part => {
      if (typeof part === "string") return line.append(part);
      const node = element(part.href ? "a" : "span", part.className, part.text);
      if (part.href) {
        node.href = part.href;
        node.target = "_blank";
        node.rel = "noopener noreferrer";
      }
      line.append(node);
    });
    terminalOutput.insertBefore(line, terminalPrompt);
    while (terminalOutput.children.length > 90) terminalOutput.firstElementChild.remove();
    return line;
  }
  const muted = parts => print(parts, "terminal-muted");

  /* ---------- Project manager ---------- */
  const PROJECT_ADMIN_COMMAND = "muted_ogg";
  const adminDialog = $("#projectAdmin");
  const adminForm = $("#adminProjectForm");
  const admin = selector => $(selector, adminDialog);
  const fields = {
    title: admin("#adminTitle"),
    subtitle: admin("#adminSubtitle"),
    category: admin("#adminCategory"),
    key: admin("#adminKey"),
    shortDescription: admin("#adminShort"),
    description: admin("#adminDescription"),
    role: admin("#adminRole"),
    tech: admin("#adminTech"),
    demo: admin("#adminDemo"),
    github: admin("#adminGithub")
  };
  const imageInput = admin("#adminImage");
  let editingKey = null;
  let draftImage = "";
  let isDirty = false;
  let keyTouched = false;
  let imageRequest = 0;
  let imageBusy = false;
  let adminReturnFocus = null;
  let hasUnstoredEdits = false;

  function adminStatus(message, isError = false) {
    const status = admin("#adminStatus");
    status.textContent = message;
    status.classList.toggle("is-error", isError);
  }

  const confirmDiscard = () => !isDirty || window.confirm("Discard your unsaved changes?");
  const slugify = value => value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);

  function showBanner(source) {
    draftImage = source;
    const preview = admin("#adminImagePreview");
    if (source) preview.src = source;
    else preview.removeAttribute("src");
    admin("#adminImagePreviewWrap").hidden = !source;
    admin("#adminImageLabel").textContent = source ? "Replace banner" : "＋ Add banner";
  }

  function renderAdminList() {
    admin("#adminProjectList").replaceChildren(...projectKeys.map(key => {
      const button = element("button", "admin-project-item");
      button.type = "button";
      button.dataset.key = key;
      if (key === editingKey) button.setAttribute("aria-current", "true");
      const origin = projectState.custom[key] ? " · added" : projectState.overrides[key] ? " · edited" : "";
      button.append(element("strong", "", nameOf(projects[key])), element("small", "", `${key} · ${projects[key].category}${origin}`));
      return button;
    }));
    admin("#adminReset").disabled = !projectState.deleted.length && !Object.keys(projectState.overrides).length && !Object.keys(projectState.custom).length;
  }

  // Shows the main title bright and the secondary title dim, the way the project card will.
  function updateTitlePreview() {
    const preview = admin("#adminTitlePreview");
    preview.textContent = fields.title.value.trim() || "Project title";
    const tail = fields.subtitle.value.trim();
    if (tail) preview.append(" ", element("span", "", tail));
  }

  function loadEditor(key = null) {
    const project = key ? projects[key] : null;
    editingKey = key;
    adminForm.reset();
    Object.entries(fields).forEach(([name, field]) => {
      if (name !== "key") field.value = project?.[name] || (name === "category" ? "web" : "");
    });
    fields.key.value = key || "";
    fields.key.readOnly = Boolean(key && Object.hasOwn(builtIn, key));
    keyTouched = Boolean(key);
    imageRequest++;
    imageBusy = false;
    showBanner(project?.image || "");
    admin("#adminDelete").hidden = !key;
    admin("#adminFormTitle").textContent = key ? "Edit project" : "New project";
    isDirty = false;
    updateTitlePreview();
    adminStatus("");
    renderAdminList();
  }

  function openProjectAdmin(trigger) {
    if (adminDialog.open) return;
    closeModal({ restoreFocus: false });
    setMenu(false);
    adminReturnFocus = trigger || document.activeElement;
    projectState = readStateOrKeep();
    renderProjects();
    loadEditor(projectKeys[0] || null);
    admin("#adminCopy").hidden = true;
    adminDialog.showModal();
    root.classList.add("modal-open");
    admin(".project-admin-close").focus();
  }

  // Pick up edits made in another tab, unless this visit holds edits the browser could not keep.
  function readStateOrKeep() {
    return hasUnstoredEdits || store.get(PROJECT_STORAGE_KEY) === null ? projectState : readState();
  }

  function requestCloseAdmin() {
    if (!confirmDiscard()) return;
    isDirty = false;
    adminDialog.close();
  }

  // Applies a new state to the page and reports whether the browser could keep it.
  function commitState(nextState) {
    projectState = nextState;
    const saved = store.set(PROJECT_STORAGE_KEY, JSON.stringify(projectState));
    hasUnstoredEdits = !saved;
    renderProjects("all");
    return saved;
  }
  const cloneState = () => JSON.parse(JSON.stringify(projectState));
  const unsavedWarning = "Shown for this visit only: browser storage is full or blocked. Export a backup, or use a smaller banner.";

  adminDialog.addEventListener("close", () => {
    root.classList.remove("modal-open");
    isDirty = false;
    adminReturnFocus?.focus({ preventScroll: true });
  });
  admin(".project-admin-close").addEventListener("click", requestCloseAdmin);
  admin("#adminAddProject").addEventListener("click", () => {
    if (!confirmDiscard()) return;
    loadEditor();
    fields.title.focus();
  });
  admin("#adminProjectList").addEventListener("click", event => {
    const button = event.target.closest("[data-key]");
    if (!button || !confirmDiscard()) return;
    loadEditor(button.dataset.key);
    admin(`[data-key="${editingKey}"]`).focus();
  });
  adminForm.addEventListener("input", event => {
    event.target.setCustomValidity?.("");
    if (event.target === imageInput) return;
    isDirty = true;
    if (event.target === fields.key) keyTouched = true;
    if (event.target === fields.title && !keyTouched) fields.key.value = slugify(fields.title.value);
    if (event.target === fields.title || event.target === fields.subtitle) updateTitlePreview();
  });

  /* Banners are resized before saving because browser storage is small. */
  async function prepareBanner(file) {
    const readAsDataUrl = blob => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
    // Small GIFs are kept as they are so their animation survives.
    if (file.type === "image/gif" && file.size <= 400 * 1024) return readAsDataUrl(file);
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1200 / bitmap.width, 800 / bitmap.height);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    // Browsers without WebP export return PNG, so fall back to JPEG there.
    const webp = canvas.toDataURL("image/webp", 0.82);
    return webp.startsWith("data:image/webp") ? webp : canvas.toDataURL("image/jpeg", 0.82);
  }

  imageInput.addEventListener("change", async () => {
    const file = imageInput.files[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      imageInput.value = "";
      return adminStatus("Choose a JPG, PNG, WEBP or GIF image under 5 MB.", true);
    }
    const request = ++imageRequest;
    imageBusy = true;
    adminStatus("Preparing banner…");
    try {
      const source = await prepareBanner(file);
      if (request !== imageRequest) return;
      showBanner(source);
      isDirty = true;
      adminStatus("Banner ready. Save the project to keep it.");
    } catch {
      if (request === imageRequest) adminStatus("That image could not be read.", true);
    } finally {
      if (request === imageRequest) imageBusy = false;
      imageInput.value = "";
    }
  });
  admin("#adminRemoveImage").addEventListener("click", () => {
    imageRequest++;
    imageBusy = false;
    showBanner("");
    isDirty = true;
    adminStatus("Banner will be removed when you save.");
    imageInput.focus();
  });

  function rejectField(field, message) {
    field.setCustomValidity(message);
    field.reportValidity();
    adminStatus(message, true);
  }

  adminForm.addEventListener("submit", event => {
    event.preventDefault();
    if (imageBusy) return adminStatus("The banner is still being prepared. Try again in a moment.", true);
    const blank = Object.values(fields).find(field => field.required && !field.value.trim());
    if (blank) return rejectField(blank, "Please fill in this field.");
    const key = fields.key.value.trim();
    if (!KEY_PATTERN.test(key)) return rejectField(fields.key, "Use 2–40 lowercase letters, numbers or hyphens.");
    if (RESERVED_KEYS.includes(key)) return rejectField(fields.key, "That key is reserved for a filter or command.");
    if (key !== editingKey && (Object.hasOwn(projects, key) || Object.hasOwn(builtIn, key))) {
      return rejectField(fields.key, "That project key is already in use.");
    }
    const badUrl = [fields.demo, fields.github].find(field => field.value.trim() && !safeUrl(field.value));
    if (badUrl) return rejectField(badUrl, "Links must start with https:// or http://.");

    const previous = editingKey ? projects[editingKey] : null;
    const values = Object.fromEntries(Object.entries(fields).map(([name, field]) => [name, field.value.trim()]));
    const sameCategory = previous && previous.category === values.category;
    const position = editingKey ? projectKeys.indexOf(editingKey) + 1 : projectKeys.length + 1;
    const base = Object.hasOwn(builtIn, key) ? builtIn[key] : {};
    const project = cleanProject({
      ...values,
      eyebrow: sameCategory ? previous.eyebrow : `${pad(position)} / ${categories[values.category].eyebrow}`,
      image: draftImage,
      aliases: []
    }, key, base);

    const next = cloneState();
    if (editingKey && editingKey !== key) delete next.custom[editingKey];
    next[Object.hasOwn(builtIn, key) ? "overrides" : "custom"][key] = project;
    const saved = commitState(next);
    loadEditor(key);
    adminStatus(saved ? `✓ ${nameOf(project)} saved. The portfolio is updated.` : unsavedWarning, !saved);
  });

  admin("#adminDelete").addEventListener("click", () => {
    const key = editingKey;
    if (!key || !window.confirm(`Delete ${nameOf(projects[key])} from this browser?`)) return;
    const next = cloneState();
    delete next.overrides[key];
    delete next.custom[key];
    if (Object.hasOwn(builtIn, key)) next.deleted = [...new Set([...next.deleted, key])];
    const saved = commitState(next);
    loadEditor(projectKeys[0] || null);
    adminStatus(saved ? "Project deleted from this browser." : unsavedWarning, !saved);
    admin("#adminAddProject").focus();
  });

  admin("#adminReset").addEventListener("click", () => {
    if (!window.confirm("Remove every local edit and added project, and restore the original projects?")) return;
    const saved = commitState(emptyState());
    loadEditor(projectKeys[0]);
    adminStatus(saved ? "Original projects restored." : unsavedWarning, !saved);
    admin("#adminAddProject").focus();
  });

  /* ---------- Backup: export, copy and import ---------- */
  const backupJson = () => JSON.stringify({ version: 2, exportedAt: new Date().toISOString(), ...projectState }, null, 2);
  const backupSummary = () => {
    const added = Object.keys(projectState.custom).length;
    const edited = Object.keys(projectState.overrides).length;
    return `${added} added, ${edited} edited, ${projectState.deleted.length} deleted`;
  };

  admin("#adminExport").addEventListener("click", () => {
    const url = URL.createObjectURL(new Blob([backupJson()], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "ishan-portfolio-projects-backup.json";
    adminDialog.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    admin("#adminCopy").hidden = false;
    adminStatus(`✓ Backup download started (${backupSummary()}).${isDirty ? " Unsaved form changes are not included." : ""}`);
  });
  admin("#adminCopy").addEventListener("click", async () => {
    const copied = await copyText(backupJson(), adminDialog);
    adminStatus(copied ? "✓ Backup JSON copied to your clipboard." : "Copying is blocked in this browser.", !copied);
  });
  admin("#adminImport").addEventListener("change", async () => {
    const input = admin("#adminImport");
    const file = input.files[0];
    if (!file) return;
    try {
      const raw = JSON.parse(await file.text());
      if (!isRecord(raw) || !isRecord(raw.overrides) || !isRecord(raw.custom)) throw new Error("Not a project backup");
      if (!window.confirm("Replace the local project edits with this backup?")) return;
      const saved = commitState(cleanState(raw));
      loadEditor(projectKeys[0] || null);
      adminStatus(saved ? `✓ Backup imported (${backupSummary()}).` : unsavedWarning, !saved);
    } catch {
      adminStatus("That file is not a valid project backup.", true);
    } finally {
      input.value = "";
    }
  });

  /* ---------- Social links ---------- */
  // URLs live in index.html only: edit the data-social links there and the terminal follows.
  const socials = Object.fromEntries($$("a[data-social]").map(link => [link.dataset.social, link]));

  function printSocial(name) {
    const link = socials[name];
    print([green(name), " — ", { text: link.href, className: "terminal-link", href: link.href }]);
  }

  function openSocial(name) {
    const link = socials[name];
    if (!link) return muted(["No social link named ", green(name), ". Try ", green("socials"), "."]);
    window.open(link.href, "_blank", "noopener,noreferrer");
    print([`✓ Opening ${link.dataset.label} in a new tab. `, { text: "Open it here ↗", className: "terminal-link", href: link.href }]);
    if (new URL(link.href).pathname === "/") muted(`No profile username is set yet, so this is the ${link.dataset.label} home page.`);
  }

  const socialCommand = name => ({ usage: name, about: `open ${name}`, run: () => openSocial(name) });

  function listSocials(argument) {
    if (argument) return openSocial(argument);
    Object.keys(socials).forEach(printSocial);
    muted(["Open one with ", green("socials <name>"), " or select a link."]);
  }

  function quickProject(key) {
    if (!Object.hasOwn(projects, key)) return muted("That project has been removed in this browser. Restore it in the project manager.");
    const project = projects[key];
    print([green(nameOf(project)), ` — ${project.description}`]);
    muted(`${project.role} · ${project.tech}`);
    openProject(key, terminalInput);
  }

  function listProjects() {
    if (!projectKeys.length) return muted("No projects to show.");
    projectKeys.forEach((key, index) => print([green(key), ` — ${pad(index + 1)} ${nameOf(projects[key])}`]));
    muted(["Open one with ", green("projects <name>"), "."]);
  }

  const commands = {
    help: {
      usage: "help",
      about: "show this list",
      run() {
        print("Available commands:");
        Object.values(commands).forEach(command => print([green(command.usage), ` — ${command.about}`]));
        muted("↑ ↓ history · Tab autocomplete · Ctrl+L clear");
      }
    },
    about: { usage: "about", about: "a little about me", run: () => print("I'm Ishan Shrestha — a web developer and UI designer who enjoys building clean, functional digital experiences.") },
    whoami: { usage: "whoami", about: "the one-line version", run: () => print("ishan — developer, UI designer, curious maker. Based in Kathmandu, Nepal.") },
    stack: { usage: "stack", about: "tools I work with", run: () => print("HTML · CSS · JavaScript · PHP · MySQL · React Native · Figma · Git & GitHub · C") },
    sports: { usage: "sports", about: "what I do beyond code", run: () => print("Beyond the screen: basketball, futsal, trekking, hiking, color-grading footage, and fine-tuning lightweight tools.") },
    projects: {
      usage: "projects [name]",
      about: "selected work, or open one",
      get options() { return ["list", "all", "web", "mobile", "concept", ...projectKeys]; },
      run(argument) {
        if (!argument) {
          muted("Loading selected work…");
          listProjects();
          scrollToSection("#portfolio");
        } else if (argument === "list") {
          listProjects();
        } else if (filterButtons.some(button => button.dataset.filter === argument)) {
          applyFilter(argument);
          muted(`Filter set to "${argument}".`);
          scrollToSection("#portfolio");
        } else if (findProject(argument)) {
          const key = findProject(argument);
          muted(`Opening ${nameOf(projects[key])}…`);
          openProject(key, terminalInput);
        } else {
          muted(["No project called ", green(argument), ". Try ", green("projects list"), "."]);
        }
      }
    },
    contact: {
      usage: "contact",
      about: "open a conversation",
      run() {
        muted("Opening the contact section…");
        scrollToSection("#contact");
      }
    },
    beanflow: { usage: "beanflow", about: "BeanFlow quick look", run: () => quickProject("beanflow") },
    moneyflow: { usage: "moneyflow", about: "MoneyFlow quick look", run: () => quickProject("moneyflow") },
    socials: { usage: "socials [name]", about: "social links", get options() { return Object.keys(socials); }, run: listSocials },
    links: { usage: "links", about: "same as socials", get options() { return Object.keys(socials); }, run: listSocials },
    instagram: socialCommand("instagram"),
    facebook: socialCommand("facebook"),
    github: socialCommand("github"),
    pulse: {
      usage: "pulse [on|off]",
      about: "breathing ambient glow",
      options: ["on", "off"],
      run(argument) {
        if (argument && !["on", "off"].includes(argument)) return muted("Use: pulse on, or pulse off.");
        const on = argument ? argument === "on" : !root.classList.contains("pulse");
        if (on) setAmbient(true);
        root.classList.toggle("pulse", on);
        print(`Pulse ${on ? "on" : "off"}.${on && motionQuery.matches ? " Reduced motion is set, so the glow stays still." : ""}`);
      }
    },
    theme: {
      usage: "theme [color]",
      about: accents.join(" / "),
      options: accents,
      run(argument) {
        const current = root.dataset.accent || "blue";
        const next = argument || accents[(accents.indexOf(current) + 1) % accents.length];
        if (!accents.includes(next)) return muted(`Unknown theme. Choose: ${accents.join(", ")}.`);
        setAccent(next);
        print(["Accent set to ", blue(next), "."]);
      }
    },
    ambient: {
      usage: "ambient [on|off]",
      about: "background glow and grid",
      options: ["on", "off"],
      run(argument) {
        if (argument && !["on", "off"].includes(argument)) return muted("Use: ambient on, or ambient off.");
        const on = argument ? argument === "on" : root.classList.contains("no-ambient");
        setAmbient(on);
        print(`Ambient mode ${on ? "on" : "off"}.`);
      }
    },
    time: {
      usage: "time",
      about: "my local time in Kathmandu",
      run() {
        const now = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kathmandu", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date());
        print(`Kathmandu: ${now} (UTC+05:45)`);
      }
    },
    history: {
      usage: "history",
      about: "recent commands",
      run: () => commandHistory.slice(-10).forEach((entry, index) => muted(`${pad(index + 1)}  ${entry}`))
    },
    clear: { usage: "clear", about: "clear this terminal", run: () => clearTerminal() }
  };

  function clearTerminal() {
    terminalOutput.replaceChildren(terminalPrompt);
    muted(["Terminal cleared. Type ", green("help"), " to see commands."]);
    terminalOutput.scrollTop = 0;
  }

  function runCommand(raw) {
    const input = raw.trim();
    if (!input) return;
    if (commandHistory.at(-1) !== input) commandHistory.push(input);
    if (commandHistory.length > 50) commandHistory.shift();
    historyIndex = commandHistory.length;
    draft = "";

    const [name, ...rest] = input.toLowerCase().split(/\s+/);
    const echo = print([blue("MUTED ~ $"), ` ${input}`]);
    if ([name, ...rest].join(" ") === PROJECT_ADMIN_COMMAND) openProjectAdmin(terminalInput);
    else if (Object.hasOwn(commands, name)) commands[name].run(rest.join(" "));
    else muted(["Command not found: ", green(name), ". Type ", green("help"), " for options."]);

    // Short output ends with the prompt in view; long output keeps its first line in view.
    if (echo.isConnected) {
      const fits = terminalOutput.scrollHeight - echo.offsetTop <= terminalOutput.clientHeight;
      terminalOutput.scrollTop = fits ? terminalOutput.scrollHeight : echo.offsetTop - 12;
    }
  }

  // Returns the completed input, the unchanged input, or the longest shared prefix.
  function complete(value) {
    const [name, ...rest] = value.toLowerCase().split(" ");
    const completingName = rest.length === 0;
    const pool = completingName ? Object.keys(commands) : (Object.hasOwn(commands, name) && commands[name].options) || [];
    const partial = completingName ? name : rest.join(" ");
    const hits = pool.filter(option => option.startsWith(partial));
    if (!hits.length) return value;
    let shared = hits[0];
    hits.forEach(hit => { while (!hit.startsWith(shared)) shared = shared.slice(0, -1); });
    return completingName ? shared : `${name} ${shared}`;
  }

  $("#terminalForm").addEventListener("submit", event => {
    event.preventDefault();
    const value = terminalInput.value;
    terminalInput.value = "";
    runCommand(value);
  });
  terminalInput.addEventListener("keydown", event => {
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      if (!commandHistory.length) return;
      event.preventDefault();
      if (historyIndex === commandHistory.length) draft = terminalInput.value;
      historyIndex = Math.max(0, Math.min(commandHistory.length, historyIndex + (event.key === "ArrowUp" ? -1 : 1)));
      terminalInput.value = commandHistory[historyIndex] ?? draft;
    } else if (event.key === "Tab" && !event.shiftKey && terminalInput.value) {
      // Only capture Tab when there is something to complete, so keyboard users are never trapped.
      const completed = complete(terminalInput.value);
      if (completed === terminalInput.value) return;
      event.preventDefault();
      terminalInput.value = completed;
    } else if (event.key.toLowerCase() === "l" && event.ctrlKey) {
      event.preventDefault();
      clearTerminal();
    }
  });
  // One chip for every command, so new commands appear here automatically.
  Object.keys(commands).forEach(name => {
    const chip = element("button", "", name);
    chip.type = "button";
    chip.addEventListener("click", () => runCommand(name));
    $("#commandChips").append(chip);
  });
  // Clicking the screen puts the cursor back on the prompt, like a real terminal.
  terminalOutput.addEventListener("click", event => {
    if (event.target.closest("a") || String(window.getSelection())) return;
    terminalInput.focus({ preventScroll: true });
  });
  $(".terminal-clear").addEventListener("click", clearTerminal);

  /* ---------- Subtle pointer tilt ---------- */
  const tiltCard = $(".tilt-card");
  const finePointer = window.matchMedia("(pointer: fine)");
  let frame = 0;
  function resetTilt() {
    cancelAnimationFrame(frame);
    tiltCard.style.transform = "";
  }
  tiltCard.addEventListener("pointermove", event => {
    if (motionQuery.matches || !finePointer.matches) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const rect = tiltCard.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      tiltCard.style.transform = `perspective(900px) rotateY(${x * 2.2}deg) rotateX(${-y * 2.2}deg)`;
    });
  });
  tiltCard.addEventListener("pointerleave", resetTilt);
  motionQuery.addEventListener("change", resetTilt);

  /* ---------- Contact form (Web3Forms) ---------- */
  const contactForm = $("#contactForm");
  const submitButton = $("#submitBtn");
  const feedback = $("#formFeedback");
  const subjectField = $("#subject");
  const messageField = $("#message");
  const counter = $("#charCount");
  const counterBar = $("#charMeter");
  const counterStatus = $("#charStatus");
  const promptButtons = $$(".prompt-chip");
  const starters = {
    project: { subject: "Project idea", message: "Hi Ishan, I have a project in mind. Here is the short version: " },
    collab: { subject: "Collaboration", message: "Hi Ishan, I'd like to collaborate with you. What I'm working on: " },
    hello: { subject: "Just saying hello", message: "Hi Ishan, I came across your portfolio and wanted to say hello. " }
  };

  function showFeedback(message, type = "") {
    feedback.textContent = message;
    feedback.className = `feedback-msg ${type}`.trim();
  }

  function updateCounter() {
    const length = messageField.value.length;
    const limit = messageField.maxLength;
    counter.textContent = `${length} / ${limit}`;
    counterBar.style.transform = `scaleX(${Math.min(length / limit, 1)})`;
    const nearLimit = limit - length <= 100;
    counter.parentElement.classList.toggle("near-limit", nearLimit);
    const announcement = length >= limit ? "Character limit reached." : nearLimit ? "Under 100 characters left." : "";
    if (counterStatus.textContent !== announcement) counterStatus.textContent = announcement;
  }

  function syncPromptChips() {
    promptButtons.forEach(button => {
      button.setAttribute("aria-pressed", String(subjectField.value === starters[button.dataset.prompt].subject));
    });
  }

  // A starter only replaces empty fields or another untouched starter, never the visitor's own words.
  promptButtons.forEach(button => button.addEventListener("click", () => {
    const starter = starters[button.dataset.prompt];
    let kept = false;
    [[subjectField, "subject"], [messageField, "message"]].forEach(([field, part]) => {
      const untouched = !field.value.trim() || Object.values(starters).some(item => item[part] === field.value);
      if (untouched) field.value = starter[part];
      else kept = true;
    });
    showFeedback(kept ? "Kept the text you already wrote." : "");
    updateCounter();
    syncPromptChips();
    messageField.focus();
    messageField.setSelectionRange(messageField.value.length, messageField.value.length);
  }));

  contactForm.addEventListener("input", event => {
    event.target.setCustomValidity?.("");
    updateCounter();
    syncPromptChips();
  });
  messageField.addEventListener("keydown", event => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      if (!submitButton.disabled) contactForm.requestSubmit(submitButton);
    }
  });

  function setSending(sending) {
    submitButton.disabled = sending;
    contactForm.setAttribute("aria-busy", String(sending));
    submitButton.firstChild.textContent = sending ? "Sending… " : "Send message ";
  }

  contactForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (submitButton.disabled) return;
    showFeedback("");
    if (contactForm.elements.botcheck.checked) return;

    // "required" accepts spaces alone, so check the trimmed values too.
    const blank = $$("input[required], textarea[required]", contactForm).find(field => !field.value.trim());
    if (blank) {
      blank.setCustomValidity("Please fill in this field.");
      blank.reportValidity();
      return;
    }
    if (!contactForm.elements.access_key.value.trim()) {
      showFeedback("The form is not configured yet. Please use the email link instead.", "error");
      return;
    }

    const payload = JSON.stringify(Object.fromEntries(new FormData(contactForm)));
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    setSending(true);
    try {
      const response = await fetch(contactForm.action, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: payload,
        signal: controller.signal
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        showFeedback(result.message || "The message could not be sent. Please try again in a moment.", "error");
        return;
      }
      contactForm.reset();
      updateCounter();
      syncPromptChips();
      showFeedback("Message sent successfully. Thanks for reaching out!", "success");
    } catch (error) {
      showFeedback(error.name === "AbortError"
        ? "The request timed out, so delivery is unconfirmed. Your text is still here."
        : "Network error. Check your connection and try again. Your text is still here.", "error");
    } finally {
      clearTimeout(timeout);
      setSending(false);
    }
  });
  updateCounter();
  syncPromptChips();

  $("#year").textContent = new Date().getFullYear();
  openFromHash();
});