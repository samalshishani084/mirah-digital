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

  /* Physical Brand & Print Showcase sector switcher (accessible ARIA tabs). */
  var collections = {
    automotive: {
      sector: "COLLECTION A · AUTOMOTIVE IDENTITY",
      title: "AutoFix Pro — Workshop & Vehicle System",
      text: "A unified black-and-orange brand system spanning matte business cards, service guides, inspection clipboards, die-cut vinyl decals, and custom branded keychains.",
      image: "/assets/images/showcase-automotive.webp",
      alt: "Editorial concept mockup showing AutoFix Pro matte black and orange business cards, folded service guide flyer, key fob with orange keychain, vinyl decal sheet, and workshop stationery",
      pill: "Concept mockup · Print, vinyl & branded accessories",
      items: ["Business cards", "Service guide flyer", "Vinyl decal sheet", "Branded keychain", "Service clipboard", "Workshop stationery"],
      conceptHref: "/samples/automotive/autofix-pro/",
      conceptLabel: "Explore AutoFix Pro web concept",
      briefService: "Print, Vinyl & 3D Production"
    },
    technology: {
      sector: "COLLECTION B · TECHNOLOGY IDENTITY",
      title: "Synapto — Connected Digital & Print Suite",
      text: "Deep midnight navy and blue-violet foil treatments carried seamlessly across rigid packaging, embossed stationery, business cards, mobile screens, and web dashboards.",
      image: "/assets/images/showcase-technology.webp",
      alt: "Editorial studio mockup showing Synapto navy and blue-violet business cards, rigid packaging box, corporate letterhead, envelope, smartphone, and laptop interface",
      pill: "Concept mockup · Identity, packaging & digital UI",
      items: ["Foil-style business cards", "Rigid packaging box", "Corporate letterhead", "Matching envelope", "Mobile splash UI", "Web dashboard"],
      conceptHref: "/samples/technology/synapto/",
      conceptLabel: "Explore Synapto web concept",
      briefService: "Brand & Digital Identity"
    },
    hospitality: {
      sector: "COLLECTION C · HOSPITALITY IDENTITY",
      title: "Sorella Table — Dining, Menu & Takeaway",
      text: "Warm textured linen paper, blind-embossed menus, cotton business cards, and custom-labeled kraft takeaway boxes designed to extend dining atmosphere beyond the table.",
      image: "/assets/images/showcase-hospitality.webp",
      alt: "Overhead editorial mockup of Sorella Table embossed cream menu, olive and cream business cards, kraft takeaway box with custom seal label, and folded supper card",
      pill: "Concept mockup · Menus, labels & takeaway packaging",
      items: ["Embossed menu", "Cotton business cards", "Kraft box seal label", "Seasonal supper card", "Warm hospitality palette", "Tabletop collateral"],
      conceptHref: "/samples/hospitality/sorella-table/",
      conceptLabel: "Explore Sorella Table web concept",
      briefService: "Print, Vinyl & 3D Production"
    },
    healthcare: {
      sector: "COLLECTION D · HEALTHCARE & PROFESSIONAL",
      title: "Luma Family Clinic — Patient & Office Suite",
      text: "Calm mint-teal and crisp off-white appointment cards, trifold patient guides, letterheads, envelopes, and patient tablet interfaces structured for readability and trust.",
      image: "/assets/images/showcase-healthcare.webp",
      alt: "Editorial flat-lay mockup of Luma Family Clinic rounded appointment cards, Patient Guide brochure, letterhead, teal-flap envelope, and tablet interface",
      pill: "Concept mockup · Appointment cards, guides & UI",
      items: ["Rounded appointment cards", "Patient guide trifold", "Clinic letterhead", "Teal-flap envelopes", "Tablet intake UI", "Accessible typography"],
      conceptHref: "/samples/healthcare/luma-family-clinic/",
      conceptLabel: "Explore Luma Clinic web concept",
      briefService: "Brand & Digital Identity"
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
      briefService: "Print, Vinyl & 3D Production"
    }
  };

  var tabs = Array.prototype.slice.call(document.querySelectorAll(".showcase-tab"));
  var imgEl = document.getElementById("showcaseImg");
  var pillEl = document.getElementById("showcasePill");
  var sectorEl = document.getElementById("showcaseSector");
  var titleEl = document.getElementById("showcaseTitle");
  var textEl = document.getElementById("showcaseText");
  var itemsEl = document.getElementById("showcaseItems");
  var conceptLink = document.getElementById("showcaseConceptLink");
  var briefLink = document.getElementById("showcaseBriefLink");

  function activateCollection(key) {
    var data = collections[key];
    if (!data) return;
    tabs.forEach(function (tab) {
      var active = tab.getAttribute("data-collection") === key;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });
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

  /* Sync data-brief-service clicks (including dynamic showcase CTA) to the brief form select. */
  document.addEventListener("click", function (event) {
    var trigger = event.target.closest("[data-brief-service]");
    if (!trigger) return;
    var needSelect = document.getElementById("need");
    if (!needSelect) return;
    var service = trigger.getAttribute("data-brief-service");
    if (service && Array.prototype.some.call(needSelect.options, function (opt) { return opt.value === service; })) {
      needSelect.value = service;
      needSelect.dispatchEvent(new Event("change", { bubbles: true }));
    }
  });
})();
