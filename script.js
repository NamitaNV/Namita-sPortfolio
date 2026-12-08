/* ============================================================
   NAMI — portfolio interactions
   - cursor-tracking robot + chat assistant
   - draggable 3D project carousel
   ============================================================ */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  /* ---------------- Base UI ---------------- */
  const nav = $("#nav");
  const navLinks = $("#navLinks");
  const burger = $("#burger");
  const progress = $("#progress");
  const launcher = $("#botLauncher");

  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  function closeMenu() {
    navLinks.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
  }

  burger.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    burger.setAttribute("aria-expanded", String(open));
  });

  navLinks.addEventListener("click", (e) => {
    if (e.target.closest("a")) closeMenu();
  });

  const sectionIds = ["home", "about", "skills", "experience", "projects", "contact"];
  const sectionEls = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
  const navAnchors = $$(".nav-links a");

  let scrollQueued = false;
  function onScroll() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    progress.style.width = `${max > 0 ? clamp((window.scrollY / max) * 100, 0, 100) : 0}%`;
    nav.classList.toggle("scrolled", window.scrollY > 14);
    if (launcher) launcher.classList.toggle("show", window.scrollY > window.innerHeight * 0.55);

    let current = "home";
    for (const sec of sectionEls) {
      if (sec.getBoundingClientRect().top <= window.innerHeight * 0.42) current = sec.id;
    }
    navAnchors.forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === `#${current}`);
    });
  }

  window.addEventListener(
    "scroll",
    () => {
      if (scrollQueued) return;
      scrollQueued = true;
      requestAnimationFrame(() => {
        onScroll();
        scrollQueued = false;
      });
    },
    { passive: true }
  );
  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) closeMenu();
  });
  onScroll();

  /* ---------------- Reveal + counters ---------------- */
  const revealEls = $$(".reveal");
  $$(".skills-grid .skill-card").forEach((el, i) => (el.style.transitionDelay = `${i * 65}ms`));
  $$(".timeline .exp-item").forEach((el, i) => (el.style.transitionDelay = `${i * 65}ms`));
  $$(".edu-grid .edu-card").forEach((el, i) => (el.style.transitionDelay = `${i * 65}ms`));

  if (reduceMotion) {
    revealEls.forEach((el) => el.classList.add("in"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  const counterEls = $$("[data-count]");
  function animateCounter(el) {
    const target = Number(el.dataset.count) || 0;
    if (reduceMotion) {
      el.textContent = String(target);
      return;
    }
    const start = performance.now();
    const duration = 1300;
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  if (counterEls.length) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counterEls.forEach((el) => counterObserver.observe(el));
  }

  /* ---------------- Rotating hero role ---------------- */
  const roles = [
    "Python backend engineer",
    "GenAI & RAG developer",
    "Full-stack problem solver",
    "ML pipeline builder",
  ];
  const roleEl = $("#roleSwap");
  if (roleEl && !reduceMotion) {
    let roleIndex = 0;
    setInterval(() => {
      roleEl.classList.add("swap");
      setTimeout(() => {
        roleIndex = (roleIndex + 1) % roles.length;
        roleEl.textContent = roles[roleIndex];
        roleEl.classList.remove("swap");
      }, 300);
    }, 3200);
  }

  /* ---------------- Robot ---------------- */
  const robot = $("#robot");
  const speech = $("#speech");
  const speechText = $("#speechText");

  const speechLines = [
    "Hi, I'm NAMI — Namita's portfolio bot. Click me or ask a question!",
    "Tip: drag the project carousel to spin it.",
    "Python, RAG, FastAPI, Docker… ask me anything.",
    "My eyes follow your cursor. Go on, try it.",
  ];

  if (robot) {
    let speechIndex = 0;
    let speechPaused = false;
    if (speechText && !reduceMotion) {
      setInterval(() => {
        if (document.hidden || speechPaused) return;
        speechText.classList.add("fade");
        setTimeout(() => {
          speechIndex = (speechIndex + 1) % speechLines.length;
          speechText.textContent = speechLines[speechIndex];
          speechText.classList.remove("fade");
        }, 320);
      }, 5400);
    }

    // Eyes + head follow the pointer
    window.addEventListener(
      "pointermove",
      (e) => {
        const r = robot.getBoundingClientRect();
        if (!r.width) return;
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const nx = clamp((e.clientX - cx) / (window.innerWidth * 0.55), -1, 1);
        const ny = clamp((e.clientY - cy) / (window.innerHeight * 0.55), -1, 1);
        robot.style.setProperty("--look-x", `${(nx * 7).toFixed(2)}px`);
        robot.style.setProperty("--look-y", `${(ny * 6).toFixed(2)}px`);
        robot.style.setProperty("--tilt-x", `${(-ny * 4).toFixed(2)}deg`);
        robot.style.setProperty("--tilt-y", `${(nx * 6).toFixed(2)}deg`);
      },
      { passive: true }
    );

    // Blink on a human-ish rhythm
    function blink() {
      if (document.hidden) return;
      robot.classList.add("blink");
      setTimeout(() => robot.classList.remove("blink"), 140);
      if (Math.random() < 0.25) {
        setTimeout(() => {
          robot.classList.add("blink");
          setTimeout(() => robot.classList.remove("blink"), 120);
        }, 280);
      }
    }
    if (!reduceMotion) {
      (function scheduleBlink() {
        setTimeout(() => {
          blink();
          scheduleBlink();
        }, 2600 + Math.random() * 3200);
      })();
    }

    function waveAndTalk() {
      robot.classList.add("wave", "talking");
      setTimeout(() => robot.classList.remove("wave"), 1900);
      setTimeout(() => robot.classList.remove("talking"), 1200);
    }

    function interact() {
      waveAndTalk();
      speechPaused = true;
      if (speechText) {
        speechText.textContent = "Let's chat — I know the whole résumé.";
        speechText.classList.remove("fade");
      }
      setTimeout(openChat, 420);
    }

    robot.addEventListener("click", interact);
    robot.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        interact();
      }
    });

    if (speech) {
      speech.style.cursor = "pointer";
      speech.addEventListener("click", openChat);
    }
  }

  /* ---------------- NAMI chat ---------------- */
  const chatPanel = $("#chatPanel");
  const chatClose = $("#chatClose");
  const chatBody = $("#chatBody");
  const chatForm = $("#chatForm");
  const chatInput = $("#chatInput");
  const chatChips = $("#chatChips");
  let chatOpen = false;
  let hasSpoken = false;

  const answers = [
    {
      test: /(resume|résumé|cv|download)/i,
      reply:
        'You can <a href="assets/Namita-Nandakumar-Varier-Resume.pdf" download>download the résumé here</a> — it also opens as a PDF in a new tab.',
    },
    {
      test: /(skill|tech|stack|language|python|fastapi|flask|react|docker|database|sql|good at|dotnet|signalr|c#)/i,
      reply:
        "Namita works across <strong>Python backend</strong> (FastAPI, Flask, Spring Boot), <strong>full-stack</strong> (React, ASP.NET Core, SignalR) and <strong>GenAI/ML</strong> - RAG with LangChain, LLM orchestration across Gemini, OpenAI, Groq and Ollama, plus PyTorch and TensorFlow. She ships with PostgreSQL/MySQL/SQLite, Docker, pytest and CI/CD.",
    },
    {
      test: /(project|build|portfolio|work|carousel|repo|github|flowboard|kanban)/i,
      reply:
        'Seven favourites: <strong>Flowboard</strong> (real-time SignalR Kanban with an agentic automation loop), <strong>PolicyGuard Ops</strong> (multi-tenant AI agent, 26 tests), <strong>GenAI Hub</strong> (RAG assistant), <strong>Fake News Detector</strong> (99.59% accuracy), <strong>Netflix EDA</strong>, an <strong>API failure predictor</strong> and a <strong>Next.js hospital site</strong>. Scroll to Projects and give the carousel a spin - or browse <a href="https://github.com/NamitaNV?tab=repositories" target="_blank" rel="noopener">all 35 repositories</a>.',
    },
    {
      test: /(experience|intern|job|company|evolve|udacity|zidio|aivirex)/i,
      reply:
        "Four internships: <strong>Developer Intern at Evolve Robot Lab</strong> (LLM + RAG backends, Jun–Oct 2026), <strong>AI/ML Trainee at Udacity</strong> (Oct 2025–Jan 2026), <strong>Java full-stack at Zidio</strong> (2025) and <strong>web development at AIVIREX</strong> (2023).",
    },
    {
      test: /(education|college|degree|study|cgpa|certif|course|school)/i,
      reply:
        "B.E. in Computer Science & Engineering from <strong>Chennai Institute of Technology</strong> (2021–2025, CGPA 7.66/10). Certifications include CCNA, Cisco Cybersecurity Essentials, Udacity AI/ML for ATCI and PCAP Python.",
    },
    {
      test: /(contact|email|reach|hire|linkedin|phone|call|available|opportunit|connect)/i,
      reply:
        'Email <a href="mailto:namitanv0912@gmail.com">namitanv0912@gmail.com</a>, call <a href="tel:+917397272463">+91 73972 72463</a>, or connect on <a href="https://www.linkedin.com/in/namita-nv-dev" target="_blank" rel="noopener">LinkedIn</a>. She\'s based in Chennai and open to opportunities.',
    },
    {
      test: /(hello|hi\b|hey|yo\b|namaste|good morning|good evening)/i,
      reply:
        "Hey there! 👋 I'm NAMI, Namita's portfolio robot. Ask me about her skills, projects, experience, education or how to get in touch.",
    },
  ];

  const fallback =
    "I can help with <strong>skills</strong>, <strong>projects</strong>, <strong>experience</strong>, <strong>education</strong>, <strong>contact</strong> — or say “resume”.";

  function getAnswer(question) {
    const found = answers.find((a) => a.test.test(question));
    return found ? found.reply : fallback;
  }

  function scrollChat() {
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  function addMessage(text, who, asHTML = false) {
    const wrap = document.createElement("div");
    wrap.className = `msg ${who}`;
    const p = document.createElement("p");
    if (asHTML) p.innerHTML = text;
    else p.textContent = text;
    wrap.appendChild(p);
    chatBody.appendChild(wrap);
    scrollChat();
    return wrap;
  }

  function showTyping() {
    const wrap = document.createElement("div");
    wrap.className = "msg bot";
    wrap.innerHTML = '<span class="typing"><span></span><span></span><span></span></span>';
    chatBody.appendChild(wrap);
    scrollChat();
    return wrap;
  }

  function respond(question) {
    const typing = showTyping();
    if (robot) {
      robot.classList.add("talking");
      setTimeout(() => robot.classList.remove("talking"), 900);
    }
    window.setTimeout(() => {
      typing.remove();
      addMessage(getAnswer(question), "bot", true);
    }, 720 + Math.random() * 380);
  }

  function openChat() {
    chatPanel.classList.add("open");
    chatPanel.removeAttribute("inert");
    chatPanel.setAttribute("aria-hidden", "false");
    launcher.setAttribute("aria-expanded", "true");
    chatOpen = true;
    if (!hasSpoken) {
      hasSpoken = true;
      scrollChat();
    }
    setTimeout(() => {
      if (window.matchMedia("(pointer: fine)").matches) {
        chatInput.focus({ preventScroll: true });
      }
    }, 260);
  }

  function closeChat() {
    chatPanel.classList.remove("open");
    chatPanel.setAttribute("inert", "");
    chatPanel.setAttribute("aria-hidden", "true");
    launcher.setAttribute("aria-expanded", "false");
    chatOpen = false;
  }

  $$("[data-open-chat]").forEach((btn) => btn.addEventListener("click", openChat));
  launcher.addEventListener("click", () => (chatOpen ? closeChat() : openChat()));
  chatClose.addEventListener("click", closeChat);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (chatOpen) closeChat();
      closeMenu();
    }
  });

  chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const value = chatInput.value.trim();
    if (!value) return;
    addMessage(value, "user");
    chatInput.value = "";
    respond(value);
  });

  chatChips.addEventListener("click", (e) => {
    const chip = e.target.closest("button[data-q]");
    if (!chip) return;
    const q = chip.dataset.q;
    addMessage(q, "user");
    respond(q);
  });

  // Dismiss the chat when clicking outside of it
  document.addEventListener("pointerdown", (e) => {
    if (!chatOpen) return;
    if (chatPanel.contains(e.target) || launcher.contains(e.target) || (robot && robot.contains(e.target))) return;
    if (e.target.closest("[data-open-chat]")) return;
    closeChat();
  });

  /* ---------------- 3D project carousel ---------------- */
  const stage = $("#carouselStage");
  const carousel = $("#carousel");
  const slides = $$(".slide", carousel);
  const dotsWrap = $("#dots");
  const prevBtn = $("#carPrev");
  const nextBtn = $("#carNext");
  const total = slides.length;
  const step = 360 / total;

  let angle = 0;
  let targetAngle = 0;
  let radius = 400;
  let lastActive = -1;
  let dragging = false;
  let pointerDown = false;
  let suppressClick = false;
  let startX = 0;
  let startAngle = 0;
  let lastX = 0;
  let lastTime = 0;
  let velocity = 0;
  let hoverPaused = false;
  let autoTimer = null;
  let autoPauseUntil = 0;

  slides.forEach((_, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("role", "tab");
    b.setAttribute("aria-label", `Show project ${i + 1}`);
    b.addEventListener("click", () => goTo(i));
    dotsWrap.appendChild(b);
  });
  const dots = $$("button", dotsWrap);

  function layoutCarousel() {
    if (!slides[0]) return;
    const cardWidth = slides[0].offsetWidth || 360;
    radius = Math.max(240, cardWidth * 1.18);
    carousel.style.setProperty("--radius", `${radius}px`);
    render();
  }

  function currentIndex() {
    return ((Math.round(-angle / step) % total) + total) % total;
  }

  function render() {
    slides.forEach((el, i) => {
      const a = angle + i * step;
      const facing = Math.cos((a * Math.PI) / 180);
      el.style.transform = `rotateY(${a.toFixed(2)}deg) translateZ(${radius}px)`;
      el.style.opacity = (0.14 + 0.86 * Math.max(0, (facing + 0.18) / 1.18)).toFixed(3);
      el.style.zIndex = String(100 + Math.round(facing * 100));
      el.style.pointerEvents = facing > 0.05 ? "auto" : "none";
      el.classList.toggle("is-active", facing > 0.9);
    });

    const index = currentIndex();
    if (index !== lastActive) {
      lastActive = index;
      dots.forEach((d, i) => {
        const on = i === index;
        d.classList.toggle("active", on);
        d.setAttribute("aria-selected", String(on));
      });
    }
  }

  function animate() {
    if (!dragging) {
      const diff = targetAngle - angle;
      if (Math.abs(diff) > 0.02) {
        angle += diff * (reduceMotion ? 1 : 0.12);
      } else {
        angle = targetAngle;
      }
    }
    render();
    requestAnimationFrame(animate);
  }

  function goTo(index) {
    const desired = -index * step;
    let delta = ((desired - targetAngle) % 360 + 360) % 360;
    if (delta > 180) delta -= 360;
    // Keep the long way around pleasant if it's a small jump
    targetAngle += delta;
    autoPauseUntil = Date.now() + 9000;
  }

  function nextSlide() {
    targetAngle -= step;
    autoPauseUntil = Date.now() + 9000;
  }
  function prevSlide() {
    targetAngle += step;
    autoPauseUntil = Date.now() + 9000;
  }

  prevBtn.addEventListener("click", prevSlide);
  nextBtn.addEventListener("click", nextSlide);

  function startAuto() {
    stopAuto();
    if (reduceMotion) return;
    autoTimer = setInterval(() => {
      if (hoverPaused || dragging || document.hidden || chatOpen) return;
      if (Date.now() < autoPauseUntil) return;
      targetAngle -= step;
    }, 4800);
  }
  function stopAuto() {
    if (autoTimer) clearInterval(autoTimer);
    autoTimer = null;
  }

  stage.addEventListener("pointerenter", () => {
    if (finePointer) hoverPaused = true;
  });
  stage.addEventListener("pointerleave", () => {
    hoverPaused = false;
  });

  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".car-btn")) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    pointerDown = true;
    dragging = false;
    startX = e.clientX;
    lastX = e.clientX;
    startAngle = angle;
    targetAngle = angle;
    lastTime = performance.now();
    velocity = 0;
  });

  stage.addEventListener("pointermove", (e) => {
    if (!pointerDown) return;
    const dx = e.clientX - startX;
    if (!dragging) {
      if (Math.abs(dx) < 6) return;
      // Only capture the pointer once this is clearly a drag, so that
      // ordinary clicks (card links / rotate-to-front) keep their target.
      dragging = true;
      stage.classList.add("grabbing");
      try {
        stage.setPointerCapture(e.pointerId);
      } catch (_) {
        /* ignore */
      }
    }
    angle = startAngle - dx * 0.34;
    targetAngle = angle;

    const now = performance.now();
    const dt = Math.max(now - lastTime, 1);
    velocity = (e.clientX - lastX) / dt;
    lastX = e.clientX;
    lastTime = now;
  });

  function endPointer(e) {
    if (!pointerDown) return;
    pointerDown = false;
    stage.classList.remove("grabbing");

    if (dragging) {
      dragging = false;
      const projected = angle - velocity * 120;
      targetAngle = Math.round(projected / step) * step;
      velocity = 0;
      suppressClick = true;
      autoPauseUntil = Date.now() + 9000;
      setTimeout(() => {
        suppressClick = false;
      }, 400);
    }

    if (e && e.pointerId != null) {
      try {
        stage.releasePointerCapture(e.pointerId);
      } catch (_) {
        /* ignore */
      }
    }
  }

  window.addEventListener("pointerup", endPointer);
  window.addEventListener("pointercancel", endPointer);

  // Block link navigation on side cards + rotate a clicked card to the front
  stage.addEventListener(
    "click",
    (e) => {
      if (suppressClick) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      const slide = e.target.closest(".slide");
      if (!slide) return;
      if (!slide.classList.contains("is-active")) {
        e.preventDefault();
        goTo(Number(slide.dataset.index));
      }
    },
    true
  );

  stage.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      nextSlide();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      prevSlide();
    }
  });

  window.addEventListener("resize", layoutCarousel);

  layoutCarousel();
  startAuto();
  requestAnimationFrame(animate);

  /* ---------------- Copy email ---------------- */
  const copyBtn = $("#copyEmail");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email;
      try {
        await navigator.clipboard.writeText(email);
        copyBtn.classList.add("copied");
        copyBtn.querySelector("span").textContent = "Copied!";
        setTimeout(() => {
          copyBtn.classList.remove("copied");
          copyBtn.querySelector("span").textContent = "Copy email";
        }, 1800);
      } catch (_) {
        window.location.href = `mailto:${email}`;
      }
    });
  }
})();
