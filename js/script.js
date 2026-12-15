/* =========================================================
   script.js – my own JavaScript features (not Bootstrap's)
   1. Dark / light theme toggle (remembered with localStorage)
   2. Typing effect in the hero
   3. Scroll progress bar, navbar shrink, back-to-top button
   4. Reveal-on-scroll animations + animated counters
   5. DYNAMIC: education grades built from data, with averages,
      degree classification and sort toggle
   6. DYNAMIC: projects built from data, with filter, live search
      and a detail modal filled in on click
   7. Skill bars generated from data, animated when visible
   8. Contact form validation, character counter, opens email
   9. Copy-to-clipboard buttons with toast feedback
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  // Escape text before putting it into innerHTML
  const esc = (str) => String(str).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Show a Bootstrap toast with a message
  const toastEl = $("#feedbackToast");
  const toast = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 3500 });
  function showToast(message) {
    $("#toastMessage").textContent = message;
    toast.show();
  }

  // Safe localStorage (can throw in private mode)
  const store = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, val) { try { localStorage.setItem(key, val); } catch { /* ignore */ } }
  };

  /* ---------- 1. Theme toggle ---------- */
  const themeBtn = $("#themeToggle");
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-bs-theme", theme);
    themeBtn.innerHTML = theme === "dark" ? '<i class="bi bi-sun"></i>' : '<i class="bi bi-moon-stars"></i>';
    themeBtn.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
  }
  const savedTheme = store.get("theme") ||
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  applyTheme(savedTheme);
  themeBtn.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    store.set("theme", next);
  });

  /* ---------- 2. Typing effect ---------- */
  const typedEl = $("#typedRole");
  if (reduceMotion) {
    typedEl.textContent = ROLES[0];
  } else {
    let roleIndex = 0, charIndex = 0, deleting = false;
    (function type() {
      const word = ROLES[roleIndex];
      charIndex += deleting ? -1 : 1;
      typedEl.textContent = word.slice(0, charIndex);

      let delay = deleting ? 45 : 90;
      if (!deleting && charIndex === word.length) { delay = 1800; deleting = true; }
      else if (deleting && charIndex === 0) { deleting = false; roleIndex = (roleIndex + 1) % ROLES.length; delay = 400; }
      setTimeout(type, delay);
    })();
  }

  /* ---------- 3. Scroll effects ---------- */
  const nav = $("#mainNav");
  const progress = $("#scrollProgress");
  const backToTop = $("#backToTop");
  function onScroll() {
    const scrolled = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? (scrolled / max) * 100 : 0) + "%";
    nav.classList.toggle("scrolled", scrolled > 40);
    backToTop.classList.toggle("show", scrolled > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Close the mobile menu after a link is tapped
  const navCollapse = bootstrap.Collapse.getOrCreateInstance("#navLinks", { toggle: false });
  $$("#navLinks .nav-link").forEach((link) =>
    link.addEventListener("click", () => { if (window.innerWidth < 992) navCollapse.hide(); }));

  /* ---------- 4. Reveal on scroll + counters ---------- */
  function animateCounter(el) {
    const target = +el.dataset.target;
    if (reduceMotion) { el.textContent = target; return; }
    const start = performance.now(), duration = 1400;
    (function step(now) {
      const t = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))); // ease-out
      if (t < 1) requestAnimationFrame(step);
    })(start);
  }

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      $$(".counter", entry.target).forEach(animateCounter);
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.15 });
  $$(".reveal").forEach((el) => revealObserver.observe(el));

  /* ---------- 5. Education (dynamic) ---------- */
  // TU Dublin grade points used to calculate GPA (out of 4.0)
  const GRADE_POINTS = { A1: 4.0, A2: 3.6, B1: 3.2, B2: 3.0, B3: 2.8, C1: 2.6, C2: 2.4, C3: 2.0, D1: 1.6, D2: 1.2 };
  const points = (g) => (g in GRADE_POINTS ? GRADE_POINTS[g] : null);

  // Colour band for a grade
  function band(g) {
    if (g === null) return { label: "In progress", cls: "cls-ip" };
    if (g === "PS") return { label: "Pass", cls: "cls-21" };
    const p = points(g);
    if (p >= 3.6) return { label: "Excellent", cls: "cls-first" };
    if (p >= 2.8) return { label: "Very good", cls: "cls-21" };
    if (p >= 2.0) return { label: "Good", cls: "cls-22" };
    return { label: "Pass", cls: "cls-pass" };
  }

  // Credit-weighted GPA of modules with a letter grade (PS and in-progress are left out)
  function gpa(mods) {
    const graded = mods.filter((m) => points(m.grade) !== null);
    const credits = graded.reduce((sum, m) => sum + m.credits, 0);
    if (!credits) return null;
    return graded.reduce((sum, m) => sum + points(m.grade) * m.credits, 0) / credits;
  }

  function renderGrades(sortByGrade = false) {
    const accordion = $("#gradesAccordion");
    const years = [...new Set(MODULES.map((m) => m.year))].sort((a, b) => b - a); // newest first
    const ordinal = { 1: "1st", 2: "2nd", 3: "3rd", 4: "4th" };

    accordion.innerHTML = years.map((year, i) => {
      let mods = MODULES.filter((m) => m.year === year);
      if (sortByGrade) mods = [...mods].sort((a, b) => (points(b.grade) ?? -1) - (points(a.grade) ?? -1));
      const yearGpa = gpa(mods);
      const open = i === 0;

      const rows = mods.map((m) => {
        const b = band(m.grade);
        const p = points(m.grade);
        const gradeCell = m.grade === null
          ? '<span class="badge rounded-pill cls-ip">In progress</span>'
          : `<div class="d-flex align-items-center gap-2">
               <strong class="grade-letter">${esc(m.grade)}</strong>
               ${p === null ? "" : `<div class="progress grade-bar flex-grow-1" role="progressbar" aria-label="${esc(m.name)} grade points"
                    aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="4">
                 <div class="progress-bar" style="width:${(p / 4) * 100}%"></div>
               </div>`}
             </div>`;
        return `<tr>
          <td>${esc(m.name)}<small class="d-block text-body-secondary">${esc(m.code || "")}</small></td>
          <td class="text-center d-none d-sm-table-cell">${m.credits}</td>
          <td>${gradeCell}</td>
          <td class="d-none d-md-table-cell"><span class="badge rounded-pill ${b.cls}">${b.label}</span></td>
        </tr>`;
      }).join("");

      return `
        <div class="accordion-item">
          <h3 class="accordion-header">
            <button class="accordion-button ${open ? "" : "collapsed"}" type="button" data-bs-toggle="collapse"
                    data-bs-target="#year${year}" aria-expanded="${open}" aria-controls="year${year}">
              ${ordinal[year] || year + "th"} Year
              ${mods.some((m) => m.sample) ? '<span class="badge rounded-pill cls-ip ms-2 fw-normal">Sample modules*</span>' : ""}
              <span class="year-avg badge rounded-pill ${yearGpa === null ? "cls-ip" : "cls-21"}">${yearGpa === null ? "In progress" : "GPA " + yearGpa.toFixed(1)}</span>
            </button>
          </h3>
          <div id="year${year}" class="accordion-collapse collapse ${open ? "show" : ""}" data-bs-parent="#gradesAccordion">
            <div class="accordion-body p-0">
              <div class="table-responsive">
                <table class="table grade-table">
                  <thead><tr>
                    <th scope="col">Module</th>
                    <th scope="col" class="text-center d-none d-sm-table-cell">Credits</th>
                    <th scope="col">Grade</th>
                    <th scope="col" class="d-none d-md-table-cell">Band</th>
                  </tr></thead>
                  <tbody>${rows}</tbody>
                </table>
              </div>
            </div>
          </div>
        </div>`;
    }).join("");

    // Overall figures
    const overall = gpa(MODULES);
    $("#overallAvg").textContent = overall === null ? "–" : overall.toFixed(1);
    const totalCredits = MODULES.filter((m) => m.grade !== null).reduce((sum, m) => sum + m.credits, 0);
    $("#overallClass").textContent = `${totalCredits} credits earned`;
    $("#overallClass").className = "badge rounded-pill cls-21";
  }
  renderGrades();
  $("#sortGrades").addEventListener("change", (e) => renderGrades(e.target.checked));

  /* ---------- 6. Projects (dynamic) ---------- */
  const grid = $("#projectGrid");
  let currentFilter = "all";
  let searchTerm = "";

  function projectCard(p) {
    const thumb = p.image
      ? `<img src="${esc(p.image)}" alt="Screenshot of ${esc(p.title)}" loading="lazy">`
      : `<i class="bi ${esc(p.icon)}" aria-hidden="true"></i>`;
    return `
      <div class="col-sm-6 col-lg-4">
        <article class="card project-card h-100 fade-in">
          <div class="project-thumb" style="background:linear-gradient(135deg, ${p.color}, #13233a)">
            ${thumb}
            <span class="badge year-badge">Year ${p.year}</span>
          </div>
          <div class="card-body d-flex flex-column">
            ${p.sample ? '<span class="badge rounded-pill cls-ip align-self-start mb-2">Example project*</span>' : ""}
            <h3 class="h5">${esc(p.title)}</h3>
            <p class="small flex-grow-1">${esc(p.summary)}</p>
            <div class="d-flex flex-wrap gap-1 mb-3">
              ${p.tech.map((t) => `<span class="badge tech">${esc(t)}</span>`).join("")}
            </div>
            <button class="btn btn-outline-accent btn-sm align-self-start" data-project="${esc(p.id)}">
              View details <i class="bi bi-arrow-right"></i>
            </button>
          </div>
        </article>
      </div>`;
  }

  function renderProjects() {
    const term = searchTerm.toLowerCase();
    const list = PROJECTS.filter((p) =>
      (currentFilter === "all" || String(p.year) === currentFilter) &&
      (p.title + " " + p.summary + " " + p.tech.join(" ")).toLowerCase().includes(term));

    grid.innerHTML = list.map(projectCard).join("");
    $("#noProjects").classList.toggle("d-none", list.length > 0);
    $("#projectCount").textContent = `Showing ${list.length} of ${PROJECTS.length} projects`;
  }

  $$("#projectFilters .btn-filter").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$("#projectFilters .btn-filter").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.dataset.filter;
      renderProjects();
    });
  });
  $("#projectSearch").addEventListener("input", (e) => { searchTerm = e.target.value.trim(); renderProjects(); });

  // Fill and open the project modal (event delegation on the grid)
  const projectModal = bootstrap.Modal.getOrCreateInstance("#projectModal");
  grid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-project]");
    if (!btn) return;
    const p = PROJECTS.find((x) => x.id === btn.dataset.project);
    if (!p) return;

    $("#projectModalLabel").textContent = p.title;
    const links = [
      p.github ? `<a class="btn btn-accent" href="${esc(p.github)}" target="_blank" rel="noopener"><i class="bi bi-github me-1"></i> View code</a>` : "",
      p.live ? `<a class="btn btn-outline-accent" href="${esc(p.live)}" target="_blank" rel="noopener"><i class="bi bi-box-arrow-up-right me-1"></i> Live demo</a>` : ""
    ].join("");
    $("#projectModalBody").innerHTML = `
      <div class="project-thumb rounded mb-4" style="background:linear-gradient(135deg, ${p.color}, #13233a)">
        ${p.image ? `<img src="${esc(p.image)}" alt="Screenshot of ${esc(p.title)}">` : `<i class="bi ${esc(p.icon)}" aria-hidden="true"></i>`}
      </div>
      <span class="badge text-bg-accent mb-2">Year ${p.year} project</span>
      ${p.sample ? '<span class="badge rounded-pill cls-ip mb-2 ms-1">Example project – see note at the bottom of the page</span>' : ""}
      <p>${esc(p.description)}</p>
      <h3 class="h6 mt-4">Highlights</h3>
      <ul>${p.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>
      <h3 class="h6 mt-4">Built with</h3>
      <div class="d-flex flex-wrap gap-1 mb-4">${p.tech.map((t) => `<span class="badge tech">${esc(t)}</span>`).join("")}</div>
      <div class="d-flex flex-wrap gap-2">${links}</div>`;
    projectModal.show();
  });
  renderProjects();

  /* ---------- 7. Skill bars ---------- */
  $$("[data-skill-group]").forEach((pane) => {
    const group = SKILLS[pane.dataset.skillGroup] || [];
    pane.innerHTML = group.map((s) => {
      const level = s.level >= 85 ? "Advanced" : s.level >= 65 ? "Proficient" : "Developing";
      return `
        <div class="skill">
          <div class="skill-head"><span>${esc(s.name)}</span><span class="skill-level">${level}</span></div>
          <div class="progress" role="progressbar" aria-label="${esc(s.name)}" aria-valuenow="${s.level}" aria-valuemin="0" aria-valuemax="100">
            <div class="progress-bar" data-level="${s.level}"></div>
          </div>
        </div>`;
    }).join("");
  });

  const fillBars = (root) => $$(".progress-bar[data-level]", root).forEach((bar) => { bar.style.width = bar.dataset.level + "%"; });
  const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { fillBars($(".tab-pane.active", entry.target)); skillObserver.disconnect(); }
    });
  }, { threshold: 0.3 });
  skillObserver.observe($("#skills .tab-content"));
  // Animate bars in a tab when it is opened
  $$('#skillTabs button[data-bs-toggle="pill"]').forEach((tab) =>
    tab.addEventListener("shown.bs.tab", (e) => fillBars($(e.target.dataset.bsTarget))));

  /* ---------- 8. Contact form ---------- */
  const form = $("#contactForm");
  const message = $("#cfMessage");
  const counter = $("#charCount");
  const max = +message.getAttribute("maxlength");

  message.addEventListener("input", () => {
    counter.textContent = `${message.value.length} / ${max}`;
    counter.classList.toggle("near-limit", message.value.length > max * 0.9);
  });

  // Validate each field as soon as the user leaves it
  $$("input, select, textarea", form).forEach((field) => {
    field.addEventListener("blur", () => field.classList.toggle("is-invalid", !field.checkValidity()));
    field.addEventListener("input", () => { if (field.classList.contains("is-invalid")) field.classList.toggle("is-invalid", !field.checkValidity()); });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fields = $$("input, select, textarea", form);
    fields.forEach((f) => f.classList.toggle("is-invalid", !f.checkValidity()));
    const firstInvalid = fields.find((f) => !f.checkValidity());
    if (firstInvalid) { firstInvalid.focus(); showToast("Please fix the highlighted fields."); return; }

    // No server on a static site, so open the visitor's email app with the message filled in
    const subject = `${$("#cfReason").value} – from ${$("#cfName").value}`;
    const body = `${message.value}\n\n— ${$("#cfName").value} (${$("#cfEmail").value})`;
    window.location.href = `mailto:artur.andreyevich.m@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    showToast(`Thanks ${$("#cfName").value}! Your email app is opening with your message.`);
    form.reset();
    counter.textContent = `0 / ${max}`;
  });

  /* ---------- 9. Copy to clipboard ---------- */
  $$(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.innerHTML = '<i class="bi bi-check2"></i> Copied';
        showToast(`Copied ${btn.dataset.copy} to clipboard`);
        setTimeout(() => { btn.innerHTML = '<i class="bi bi-clipboard"></i> Copy'; }, 2000);
      } catch {
        showToast("Couldn't copy – please select the text instead.");
      }
    });
  });

  // Modal button: close the modal, then scroll to the contact form
  const contactModalEl = $("#contactModal");
  $("#modalToForm").addEventListener("click", () => {
    contactModalEl.addEventListener("hidden.bs.modal", () => {
      $("#contact").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      $("#cfName").focus({ preventScroll: true });
    }, { once: true });
    bootstrap.Modal.getInstance(contactModalEl).hide();
  });

  /* ---------- Bootstrap tooltips + footer year ---------- */
  $$('[data-bs-toggle="tooltip"]').forEach((el) => new bootstrap.Tooltip(el));
  $("#year").textContent = new Date().getFullYear();
});
