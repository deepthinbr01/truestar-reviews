(function () {
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mail = "mailto:dee@gettruestarreviews.com?subject=Free%20month%20-%20TrueStar%20Reviews";

  var menuBtn = document.querySelector(".menu-btn");
  var mobileNav = document.querySelector(".mobile-nav");
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", function () {
      var open = mobileNav.hasAttribute("hidden");
      if (open) mobileNav.removeAttribute("hidden");
      else mobileNav.setAttribute("hidden", "");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        mobileNav.setAttribute("hidden", "");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  document.querySelectorAll(".faq-item button").forEach(function (button) {
    button.addEventListener("click", function () {
      var item = button.parentElement;
      var open = item.classList.contains("open");
      document.querySelectorAll(".faq-item.open").forEach(function (other) {
        other.classList.remove("open");
        other.querySelector("button").setAttribute("aria-expanded", "false");
      });
      if (!open) {
        item.classList.add("open");
        button.setAttribute("aria-expanded", "true");
      }
    });
  });

  var countEl = document.getElementById("review-count");
  var liveCount = document.getElementById("live-count");
  var toast = document.getElementById("review-toast");
  if (countEl && liveCount && toast) {
    var count = 0;
    var target = 12;
    function render() {
      countEl.textContent = String(count);
      liveCount.textContent = String(count);
    }
    function tick() {
      if (count >= target) {
        toast.hidden = false;
        window.setTimeout(restart, 2800);
        return;
      }
      count += 1;
      render();
      if (count === 4 || count === 9) toast.hidden = false;
      window.setTimeout(tick, reduceMotion ? 0 : 650);
    }
    function restart() {
      if (reduceMotion) return;
      count = 0;
      toast.hidden = true;
      render();
      window.setTimeout(tick, 700);
    }
    if (reduceMotion) {
      count = target;
      render();
      toast.hidden = false;
    } else {
      render();
      window.setTimeout(tick, 500);
    }
  }

  var steps = document.querySelectorAll(".cycle-step");
  var cycleCount = document.getElementById("cycle-count");
  if (steps.length) {
    var index = 0;
    function showStep() {
      steps.forEach(function (step, i) {
        step.classList.toggle("active", i === index);
      });
      if (cycleCount) cycleCount.textContent = index >= 4 ? "13" : "12";
      index = (index + 1) % steps.length;
    }
    showStep();
    if (!reduceMotion) window.setInterval(showStep, 1600);
  }

  if (!reduceMotion && "IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(function (el) {
      observer.observe(el);
    });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) {
      el.classList.add("in");
    });
  }

  document.querySelectorAll('a[href^="mailto:"]').forEach(function (link) {
    if (!link.getAttribute("href")) link.setAttribute("href", mail);
  });
})();
