
(function () {
  "use strict";

  function initStickyNav() {
    var slot = document.querySelector(".ucb-nav-slot");
    var bar = document.querySelector(".ucb-nav-bar");
    if (!slot || !bar) return;

    var rafId = 0;
    function sync() {
      rafId = 0;
      if (window.innerWidth < 900) {
        bar.classList.remove("is-pinned");
        return;
      }
      var rect = slot.getBoundingClientRect();
      if (rect.top <= 0) {
        bar.classList.add("is-pinned");
      } else {
        bar.classList.remove("is-pinned");
      }
    }
    function schedule() {
      if (!rafId) rafId = window.requestAnimationFrame(sync);
    }
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    sync();
  }


  function initMobileNav() {
    var inner = document.querySelector(".ucb-nav-bar-inner");
    var nav = inner ? inner.querySelector(".kl-nav") : null;
    if (!inner || !nav || inner.querySelector(".kl-mobile-menu-btn")) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "kl-mobile-menu-btn";
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", "Toggle navigation menu");
    btn.textContent = "Menu";
    inner.insertBefore(btn, nav);
    btn.addEventListener("click", function () {
      var open = inner.classList.toggle("is-mobile-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.textContent = open ? "Close" : "Menu";
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && inner.classList.contains("is-mobile-open")) {
        inner.classList.remove("is-mobile-open");
        btn.setAttribute("aria-expanded", "false");
        btn.textContent = "Menu";
      }
    });
  }

  function initDropdownClose() {
    document.addEventListener("click", function (ev) {
      document.querySelectorAll("details.kl-nav-drop[open]").forEach(function (det) {
        if (!det.contains(ev.target)) det.removeAttribute("open");
      });
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") {
        document.querySelectorAll("details.kl-nav-drop[open]").forEach(function (det) {
          det.removeAttribute("open");
        });
      }
    });
  }

  function initTabs() {
    document.querySelectorAll("[data-kl-tabgroup]").forEach(function (group) {
      var btns = group.querySelectorAll("[data-kl-tab]");
      var panels = group.querySelectorAll("[data-kl-panel]");
      btns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var target = btn.getAttribute("data-kl-tab");
          btns.forEach(function (b) {
            var active = b === btn;
            b.classList.toggle("is-active", active);
            b.setAttribute("aria-selected", active ? "true" : "false");
          });
          panels.forEach(function (p) {
            p.hidden = p.getAttribute("data-kl-panel") !== target;
          });
        });
      });
    });
  }

  function initAuctionDiagram() {
    var root = document.getElementById("kl-auction-diagram");
    if (!root) return;
    var btns = root.querySelectorAll("[data-auction-step]");
    var detail = document.getElementById("kl-auction-detail");
    if (!btns.length || !detail) return;
    btns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        btns.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });
        var title = btn.getAttribute("data-step-head") || "";
        var copy = btn.getAttribute("data-step-copy") || "";
        detail.innerHTML = "<strong>" + title + ":</strong> " + copy;
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      initStickyNav();
      initMobileNav();
      initDropdownClose();
      initTabs();
      initAuctionDiagram();
    });
  } else {
    initStickyNav();
    initDropdownClose();
    initTabs();
    initAuctionDiagram();
  }
})();
