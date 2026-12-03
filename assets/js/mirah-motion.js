(function () {
  "use strict";

  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* Pause offscreen CSS marquee animations to save mobile CPU/GPU. */
  var marquee = document.querySelector(".motion-track");
  if (marquee && "IntersectionObserver" in window && !reducedMotion) {
    var marqueeIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        marquee.style.animationPlayState = entry.isIntersecting ? "running" : "paused";
      });
    }, { threshold: 0.01 });
    marqueeIo.observe(marquee);
  }

  /* Subtle pointer-driven 2.5D depth on desktop stages; resets cleanly on leave. */
  if (finePointer && !reducedMotion) {
    var stages = document.querySelectorAll("[data-depth-stage]");
    stages.forEach(function (stage) {
      var raf = 0;
      var targetX = 0;
      var targetY = 0;
      var maxTilt = Number(stage.getAttribute("data-depth-tilt") || 4);

      function apply() {
        raf = 0;
        stage.style.transform =
          "perspective(1100px) rotateX(" + targetX.toFixed(2) + "deg) rotateY(" + targetY.toFixed(2) + "deg)";
      }

      stage.addEventListener("pointermove", function (event) {
        var rect = stage.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var nx = (event.clientX - rect.left) / rect.width - 0.5;
        var ny = (event.clientY - rect.top) / rect.height - 0.5;
        targetY = nx * maxTilt;
        targetX = -ny * maxTilt;
        if (!raf) raf = requestAnimationFrame(apply);
      }, { passive: true });

      stage.addEventListener("pointerleave", function () {
        targetX = 0;
        targetY = 0;
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
        stage.style.transform = "";
      });
    });
  }

  /* Hero Multi-Touchpoint Mode Switcher (Web / Brand / Print & 3D). */
  var heroModes = {
    web: {
      url: "yourbusiness.com",
      tag: "STUDIO SYSTEM · DIGITAL WEB",
      kicker: "TAILORED WEB EXPERIENCE",
      title: "Your business, clearly presented.",
      text: "Clear messaging, sector-specific design direction, and mobile-first conversion paths built for real customers.",
      rows: [
        { icon: "✳", title: "Design that earns trust", desc: "Distinct visual direction tailored to your business." },
        { icon: "↗", title: "Journeys that convert", desc: "Make the next step obvious — call, book, enquire." },
        { icon: "◎", title: "Built to keep improving", desc: "Support, review, and iteration after launch." }
      ],
      insetTitle: "AutoFix Pro · 2.5D Bay",
      insetDesc: "Custom automotive web craft",
      insetImg: "/assets/images/autofix-coupe.webp"
    },
    brand: {
      url: "yourbrand.com / identity",
      tag: "STUDIO SYSTEM · BRAND IDENTITY",
      kicker: "COHERENT BRAND ARCHITECTURE",
      title: "One voice across every channel.",
      text: "Logo engineering, color palettes, typography systems, and brand guidelines structured for digital and physical consistency.",
      rows: [
        { icon: "◇", title: "Original & redesigned marks", desc: "Vector masters engineered for web, print, and signage." },
        { icon: "◈", title: "Color & type discipline", desc: "Contrast-verified palettes and clear typographic scale." },
        { icon: "✦", title: "Digital & social templates", desc: "Ready-to-use assets for web, decks, and profiles." }
      ],
      insetTitle: "Synapto · Identity Suite",
      insetDesc: "Foil cards, UI & packaging",
      insetImg: "/assets/images/showcase-technology.webp"
    },
    print: {
      url: "mirahstudio / print-and-3d",
      tag: "STUDIO SYSTEM · PRINT & 3D",
      kicker: "BEYOND THE SCREEN",
      title: "Tactile print, vinyl & 3D pieces.",
      text: "Business cards, menus, packaging artwork, die-cut vinyl decals, and custom 3D-printed objects prepared with real tolerances.",
      rows: [
        { icon: "▤", title: "Print & packaging prep", desc: "Bleed, safe zones, CMYK profiles, and partner specs." },
        { icon: "✂", title: "Precision vinyl cutting", desc: "Decals, labels, and small-scale signage graphics." },
        { icon: "⬡", title: "3D-printed brand pieces", desc: "Desk displays, keychains, and non-critical prototypes." }
      ],
      insetTitle: "Custom 3D & Vinyl",
      insetDesc: "Multi-color FDM & cut vinyl",
      insetImg: "/assets/images/showcase-fabrication.webp"
    }
  };

  var heroTabs = Array.prototype.slice.call(document.querySelectorAll(".hero-mode-btn"));
  function activateHeroMode(key) {
    var data = heroModes[key];
    if (!data) return;
    heroTabs.forEach(function (tab) {
      var on = tab.getAttribute("data-hero-mode") === key;
      tab.classList.toggle("active", on);
      tab.setAttribute("aria-selected", String(on));
    });
    var set = function (id, txt) { var el = document.getElementById(id); if (el) el.textContent = txt; };
    set("heroStageUrl", data.url);
    set("heroStageTag", data.tag);
    set("heroStageKicker", data.kicker);
    set("heroStageTitle", data.title);
    set("heroStageText", data.text);
    set("heroInsetTitle", data.insetTitle);
    set("heroInsetDesc", data.insetDesc);
    var img = document.getElementById("heroInsetImg");
    if (img) img.src = data.insetImg;
    var rowsWrap = document.getElementById("heroStageRows");
    if (rowsWrap) {
      rowsWrap.textContent = "";
      data.rows.forEach(function (r) {
        var row = document.createElement("div");
        row.className = "hero-visual-row";
        var ic = document.createElement("span");
        ic.className = "hero-visual-icon";
        ic.setAttribute("aria-hidden", "true");
        ic.textContent = r.icon;
        var box = document.createElement("div");
        var b = document.createElement("b");
        b.textContent = r.title;
        var sp = document.createElement("span");
        sp.textContent = r.desc;
        box.appendChild(b);
        box.appendChild(sp);
        row.appendChild(ic);
        row.appendChild(box);
        rowsWrap.appendChild(row);
      });
    }
  }
  heroTabs.forEach(function (tab, idx) {
    tab.addEventListener("click", function () { activateHeroMode(tab.getAttribute("data-hero-mode")); });
    tab.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (idx + 1) % heroTabs.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (idx - 1 + heroTabs.length) % heroTabs.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = heroTabs.length - 1;
      if (next !== null) {
        e.preventDefault();
        heroTabs[next].focus();
        heroTabs[next].click();
      }
    });
  });

  /* Light-Surface Physical Brand & Print Gallery (Collections A-E + Lightbox Zoom). */
  var collections = {
    automotive: {
      sector: "COLLECTION A · AUTOMOTIVE IDENTITY",
      title: "AutoFix Pro — Workshop & Vehicle System",
      text: "A unified black-and-orange brand system spanning matte edge-painted business cards, service guide flyers, inspection clipboards, die-cut vinyl decals, and custom branded keychains.",
      image: "/assets/images/showcase-automotive.webp",
      alt: "Editorial concept mockup showing AutoFix Pro matte black and orange business cards, folded service guide flyer, key fob with orange keychain, vinyl decal sheet, and workshop stationery",
      pill: "Concept mockup · Print, vinyl & branded accessories",
      items: ["Business cards", "Service guide flyer", "Vinyl decal sheet", "Branded keychain", "Service clipboard", "Workshop stationery"],
      conceptHref: "/samples/automotive/autofix-pro/",
      conceptLabel: "Explore AutoFix Pro web concept",
      briefService: "Print, Vinyl & 3D Production",
      swatches: ["#101113", "#ff722b", "#f4f4f2"],
      bg: "linear-gradient(142deg, #ffffff 0%, #fff4ec 100%)",
      border: "#f0dfd4",
      accent: "#d95614"
    },
    technology: {
      sector: "COLLECTION B · TECHNOLOGY IDENTITY",
      title: "Synapto — Connected Digital & Print Suite",
      text: "Deep midnight navy and electric blue-violet foil aesthetics carried seamlessly across rigid packaging, embossed stationery, business cards, mobile screens, and web dashboards.",
      image: "/assets/images/showcase-technology.webp",
      alt: "Editorial studio mockup showing Synapto navy and blue-violet business cards, rigid packaging box, corporate letterhead, envelope, smartphone, and laptop interface",
      pill: "Concept mockup · Identity, packaging & digital UI",
      items: ["Foil-style business cards", "Rigid packaging box", "Corporate letterhead", "Matching envelope", "Mobile splash UI", "Web dashboard"],
      conceptHref: "/samples/technology/synapto/",
      conceptLabel: "Explore Synapto web concept",
      briefService: "Brand & Digital Identity",
      swatches: ["#080d1f", "#5a9cff", "#9c79ff"],
      bg: "linear-gradient(142deg, #ffffff 0%, #eef2ff 100%)",
      border: "#d7e0f7",
      accent: "#5544d6"
    },
    hospitality: {
      sector: "COLLECTION C · HOSPITALITY IDENTITY",
      title: "Sorella Table — Dining, Menu & Takeaway",
      text: "Warm textured linen paper, blind-embossed seasonal menus, cotton business cards, and custom-labeled kraft takeaway boxes extending restaurant warmth from dine-in to home.",
      image: "/assets/images/showcase-hospitality.webp",
      alt: "Overhead editorial mockup of Sorella Table embossed cream menu, olive and cream business cards, kraft takeaway box with custom seal label, and folded supper card",
      pill: "Concept mockup · Menus, labels & takeaway packaging",
      items: ["Embossed menu", "Cotton business cards", "Kraft box seal label", "Seasonal supper card", "Warm hospitality palette", "Tabletop collateral"],
      conceptHref: "/samples/hospitality/sorella-table/",
      conceptLabel: "Explore Sorella Table web concept",
      briefService: "Print, Vinyl & 3D Production",
      swatches: ["#fbf6ee", "#b85c3b", "#687451"],
      bg: "linear-gradient(142deg, #ffffff 0%, #fcf4ea 100%)",
      border: "#eadac7",
      accent: "#a94d2e"
    },
    healthcare: {
      sector: "COLLECTION D · HEALTHCARE & PROFESSIONAL",
      title: "Luma Family Clinic — Patient & Office Suite",
      text: "Calm mint-teal and crisp off-white appointment cards, trifold patient guides, clinic letterheads, teal-flap envelopes, and tablet intake screens designed for clarity and reassurance.",
      image: "/assets/images/showcase-healthcare.webp",
      alt: "Editorial flat-lay mockup of Luma Family Clinic rounded appointment cards, Patient Guide brochure, letterhead, teal-flap envelope, and tablet interface",
      pill: "Concept mockup · Appointment cards, guides & UI",
      items: ["Rounded appointment cards", "Patient guide trifold", "Clinic letterhead", "Teal-flap envelopes", "Tablet intake UI", "Accessible typography"],
      conceptHref: "/samples/healthcare/luma-family-clinic/",
      conceptLabel: "Explore Luma Clinic web concept",
      briefService: "Brand & Digital Identity",
      swatches: ["#167f7b", "#dff2ed", "#f5faf9"],
      bg: "linear-gradient(142deg, #ffffff 0%, #ecf8f5 100%)",
      border: "#cde6df",
      accent: "#13716d"
    },
    fabrication: {
      sector: "COLLECTION E · CUSTOM FABRICATION",
      title: "3D Design, 3D Printing & Precision Vinyl",
      text: "Custom-modeled multi-color desk logo sculptures, branded keychains, and precision-cut matte vinyl decal sheets prepared with real tolerances, layer profiles, and transfer backing.",
      image: "/assets/images/showcase-fabrication.webp",
      alt: "Macro studio photo showing multi-color 3D-printed geometric desk logo stands and keychains alongside die-cut matte vinyl decal stickers on transfer grid backing",
      pill: "Concept mockup · 3D prints & cut vinyl decals",
      items: ["3D desk logo displays", "Custom 3D keychains", "Precision vinyl decals", "Transfer-taped graphics", "Branded labels", "Prototype pieces"],
      conceptHref: "#contact",
      conceptLabel: "Discuss a custom fabrication run",
      briefService: "Print, Vinyl & 3D Production",
      swatches: ["#258eea", "#7046ed", "#ff8a32"],
      bg: "linear-gradient(142deg, #ffffff 0%, #f3f0ff 100%)",
      border: "#ded8f8",
      accent: "#7046ed"
    }
  };

  var galleryEl = document.getElementById("brand-showcase");
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".showcase-tab"));
  var imgEl = document.getElementById("showcaseImg");
  var pillEl = document.getElementById("showcasePill");
  var sectorEl = document.getElementById("showcaseSector");
  var titleEl = document.getElementById("showcaseTitle");
  var textEl = document.getElementById("showcaseText");
  var itemsEl = document.getElementById("showcaseItems");
  var swatchesEl = document.getElementById("showcaseSwatches");
  var conceptLink = document.getElementById("showcaseConceptLink");
  var briefLink = document.getElementById("showcaseBriefLink");
  var currentCollection = collections.automotive;

  function activateCollection(key) {
    var data = collections[key];
    if (!data) return;
    currentCollection = data;
    tabs.forEach(function (tab) {
      var active = tab.getAttribute("data-collection") === key;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    if (galleryEl) {
      galleryEl.style.setProperty("--gallery-bg", data.bg);
      galleryEl.style.setProperty("--gallery-border", data.border);
      galleryEl.style.setProperty("--gallery-accent", data.accent);
    }
    if (imgEl) {
      imgEl.src = data.image;
      imgEl.alt = data.alt;
    }
    if (pillEl) pillEl.textContent = data.pill;
    if (sectorEl) sectorEl.textContent = data.sector;
    if (titleEl) titleEl.textContent = data.title;
    if (textEl) textEl.textContent = data.text;
    if (itemsEl) {
      itemsEl.textContent = "";
      data.items.forEach(function (label) {
        var span = document.createElement("span");
        span.textContent = label;
        itemsEl.appendChild(span);
      });
    }
    if (swatchesEl && data.swatches) {
      swatchesEl.textContent = "";
      data.swatches.forEach(function (hex) {
        var dot = document.createElement("i");
        dot.style.background = hex;
        swatchesEl.appendChild(dot);
      });
    }
    if (conceptLink) {
      conceptLink.href = data.conceptHref;
      conceptLink.textContent = data.conceptLabel + " ↗";
    }
    if (briefLink) {
      briefLink.setAttribute("data-brief-service", data.briefService);
    }
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
      activateCollection(tab.getAttribute("data-collection"));
    });
    tab.addEventListener("keydown", function (event) {
      var next = null;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      if (next !== null) {
        event.preventDefault();
        tabs[next].focus();
        tabs[next].click();
      }
    });
  });

  /* Accessible Mockup Detail Lightbox (<dialog>) */
  var zoomBtn = document.getElementById("showcaseZoomBtn");
  var dialog = document.getElementById("showcaseDialog");
  var dialogClose = document.getElementById("showcaseDialogClose");
  var dialogTitle = document.getElementById("showcaseDialogTitle");
  var dialogImg = document.getElementById("showcaseDialogImg");
  var dialogNote = document.getElementById("showcaseDialogNote");

  if (zoomBtn && dialog && typeof dialog.showModal === "function") {
    zoomBtn.addEventListener("click", function () {
      if (dialogTitle) dialogTitle.textContent = currentCollection.title;
      if (dialogImg) {
        dialogImg.src = currentCollection.image;
        dialogImg.alt = currentCollection.alt;
      }
      if (dialogNote) dialogNote.textContent = currentCollection.text + " (Studio concept mockup visualization.)";
      dialog.showModal();
    });
    if (dialogClose) {
      dialogClose.addEventListener("click", function () { dialog.close(); });
    }
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", function () {
      zoomBtn.focus();
    });
  }
})();
