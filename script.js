document.addEventListener("DOMContentLoaded", () => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const root = document.documentElement;
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pad = number => String(number).padStart(2, "0");

  // Storage is only a convenience; private windows and blocked site data may throw.
  const store = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* preference lasts for this visit only */ } }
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

  /* ---------- Project filters: "all" is an unconditional reset ---------- */
  const filterButtons = $$(".filter-btn");
  const projectCards = $$(".project-card");
  const projectCount = $("#projectCount");
  const matches = (card, filter) => filter === "all" || card.dataset.category === filter;

  filterButtons.forEach(button => {
    const total = projectCards.filter(card => matches(card, button.dataset.filter)).length;
    $("span", button).textContent = pad(total);
    button.addEventListener("click", () => applyFilter(button.dataset.filter));
  });

  function applyFilter(filter) {
    const selected = filterButtons.some(button => button.dataset.filter === filter) ? filter : "all";
    let visible = 0;
    projectCards.forEach(card => {
      const show = matches(card, selected);
      card.classList.toggle("is-hidden", !show);
      if (show) visible++;
    });
    filterButtons.forEach(button => {
      const active = button.dataset.filter === selected;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    projectCount.textContent = `${pad(visible)} PROJECT${visible === 1 ? "" : "S"}`;
  }
  applyFilter("all");

  /* ---------- Project data ---------- */
  const projects = {
    beanflow: {
      eyebrow: "01 / E-COMMERCE · WEB APP",
      title: "BeanFlow E-Commerce",
      description: "A specialty coffee retail platform focused on a clear shopping journey. It features multi-currency pricing, dynamic cart management, user authentication, and an admin inventory panel.",
      role: "Web application · Shopping experience",
      tech: "HTML, CSS, JavaScript, PHP, MySQL",
      aliases: ["beanflow", "coffee", "1", "01"],
      links: [{ label: "Open live demo ↗", href: "https://ishanog.github.io/coffee/", external: true }]
    },
    events: {
      eyebrow: "02 / RESERVATIONS · WEB APP",
      title: "Event Ticket Booking System",
      description: "An end-to-end event reservation web application with category filtering, booking management, and administrative controls. A project centered on connecting discovery with a manageable booking flow.",
      role: "Web application · Booking workflow",
      tech: "HTML, CSS, PHP, MySQL",
      aliases: ["events", "event", "ticket", "booking", "2", "02"],
      links: [{ label: "Discuss this project ↗", href: "#contact" }]
    },
    calendar: {
      eyebrow: "03 / PRODUCTIVITY · MOBILE",
      title: "Dual Calendar & Holiday Tracker",
      description: "A cross-platform mobile app concept that brings Bikram Sambat (BS) and Gregorian (AD) dates together, with offline holiday tracking for quick reference.",
      role: "Mobile utility · Date & holiday tracking",
      tech: "React Native, TypeScript",
      aliases: ["calendar", "holiday", "dual", "3", "03"],
      links: [{ label: "Ask for project details ↗", href: "#contact" }]
    },
    finance: {
      eyebrow: "04 / PERSONAL FINANCE · CONCEPT",
      title: "Personal Finance Tracker",
      description: "An optional concept for a lightweight personal finance dashboard: track spending, organize budgets, and make everyday money habits easier to understand. Presented as a concept rather than a released product.",
      role: "Product concept · Dashboard UI",
      tech: "UI design, JavaScript",
      aliases: ["finance", "money", "tracker", "4", "04"],
      links: [{ label: "Discuss the concept ↗", href: "#contact" }]
    }
  };
  const projectKeys = Object.keys(projects);
  const findProject = query => projectKeys.find(key => projects[key].aliases.includes(query));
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
  const background = $$("body > :not(.modal-backdrop):not(script)");
  let currentKey = null;
  let returnFocus = null;

  // Previous/next walk through whatever the active filter is showing.
  const visibleKeys = () => projectCards.filter(card => !card.classList.contains("is-hidden")).map(card => card.dataset.project);

  function renderProject(key) {
    const project = projects[key];
    currentKey = key;
    $("#modalEyebrow").textContent = project.eyebrow;
    $("#modalTitle").textContent = project.title;
    $("#modalDescription").textContent = project.description;
    $("#modalRole").textContent = project.role;
    $("#modalTech").textContent = project.tech;
    modalLinks.replaceChildren(...project.links.map(link => {
      const anchor = document.createElement("a");
      anchor.textContent = link.label;
      anchor.href = link.href;
      if (link.external) {
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
      }
      return anchor;
    }));
    const keys = visibleKeys();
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
    modalStatus.textContent = `${projects[currentKey].title}, project ${modalPosition.textContent.replace("/", "of")}`;
    if (!motionQuery.matches) {
      modalBody.animate(
        [{ opacity: 0, transform: `translateX(${step * 14}px)` }, { opacity: 1, transform: "none" }],
        { duration: 240, easing: "cubic-bezier(0.2, 0.75, 0.25, 1)" }
      );
    }
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback for insecure origins and older browsers. It must live inside the modal because the page is inert.
      const field = document.createElement("textarea");
      const focused = document.activeElement;
      field.value = text;
      field.className = "clipboard-field";
      field.readOnly = true;
      dialog.append(field);
      field.select();
      let copied = false;
      try { copied = document.execCommand("copy"); } catch { copied = false; }
      field.remove();
      focused?.focus({ preventScroll: true });
      return copied;
    }
  }

  const copyBuilders = {
    summary: (project) => `${project.title}\n${project.description}\nFocus: ${project.role}\nTechnologies: ${project.tech}`,
    link: () => `${location.href.split("#")[0]}#project-${currentKey}`
  };
  $$("[data-copy]", modal).forEach(button => button.addEventListener("click", async () => {
    const type = button.dataset.copy;
    const copied = await copyText(copyBuilders[type](projects[currentKey]));
    modalStatus.textContent = copied
      ? `✓ Project ${type} copied to your clipboard.`
      : "Copying is blocked in this browser.";
  }));

  projectCards.forEach(card => card.addEventListener("click", event => {
    if (event.target.closest("a") || String(window.getSelection())) return;
    openProject(card.dataset.project, $(".view-project", card));
  }));
  stepButtons.forEach(button => button.addEventListener("click", () => stepProject(Number(button.dataset.step))));
  closeModalButton.addEventListener("click", () => closeModal());

  // Close only when the press starts and ends on the backdrop, not after a text-selection drag.
  let pressedBackdrop = false;
  modal.addEventListener("pointerdown", event => { pressedBackdrop = event.target === modal; });
  modal.addEventListener("click", event => { if (event.target === modal && pressedBackdrop) closeModal(); });

  modalLinks.addEventListener("click", event => {
    if (event.target.closest("a")?.getAttribute("href") !== "#contact") return;
    const subject = $("#subject");
    if (!subject.value.trim()) subject.value = `About ${projects[currentKey].title}`;
    closeModal({ restoreFocus: false });
    $("#contact").focus({ preventScroll: true });
  });

  document.addEventListener("keydown", event => {
    if (modal.hidden || event.altKey || event.ctrlKey || event.metaKey) return;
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
    openProject(key, $(`[data-project="${key}"] .view-project`));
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
      const span = document.createElement("span");
      span.className = part.className;
      span.textContent = part.text;
      line.append(span);
    });
    terminalOutput.insertBefore(line, terminalPrompt);
    while (terminalOutput.children.length > 90) terminalOutput.firstElementChild.remove();
    return line;
  }
  const muted = parts => print(parts, "terminal-muted");

  function listProjects() {
    projectKeys.forEach((key, index) => print([green(key), ` — ${pad(index + 1)} ${projects[key].title}`]));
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
      options: ["list", "all", "web", "mobile", ...projectKeys],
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
          muted(`Opening ${projects[key].title}…`);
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
    const echo = print([blue("ishan@portfolio ~ $"), ` ${input}`]);
    if (Object.hasOwn(commands, name)) commands[name].run(rest.join(" "));
    else muted(["Command not found: ", green(name), ". Type ", green("help"), " for options."]);

    // Keep the start of long output in view.
    if (echo.isConnected) terminalOutput.scrollTop = echo.offsetTop - 12;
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
  $$(".command-chips button").forEach(button => button.addEventListener("click", () => runCommand(button.dataset.command)));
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