(function () {
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mail = "#signup";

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

  var form = document.getElementById("signup-form");
  var status = document.getElementById("form-status");
  if (form && status && window.fetch) {
    var endpoint = "https://formsubmit.co/ajax/gettruestarreviews@gmail.com";
    var deeLink = '<a href="mailto:dee@gettruestarreviews.com">dee@gettruestarreviews.com</a>';
    function showStatus(kind, html) {
      status.className = "form-status " + kind;
      status.innerHTML = html;
      status.hidden = false;
    }
    form.addEventListener("submit", function (event) {
      if (!form.checkValidity()) return;
      event.preventDefault();
      var button = form.querySelector('button[type="submit"]');
      var data = {};
      new FormData(form).forEach(function (value, key) {
        if (key !== "_next") data[key] = value;
      });
      button.disabled = true;
      var label = button.textContent;
      button.textContent = "Sending...";
      showStatus("pending", "Sending your request...");
      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(data)
      }).then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (body) {
          return { ok: response.ok, body: body || {} };
        });
      }).then(function (result) {
        var body = result.body;
        var success = body.success === true || body.success === "true";
        var message = String(body.message || "");
        if (/activat/i.test(message)) {
          showStatus("pending", "<strong>Thanks! We received your request.</strong> It is waiting for a one-time setup step on our side. If you don't hear from Dee within 1 business day, please email " + deeLink + ".");
          form.reset();
        } else if (result.ok && success) {
          showStatus("success", "<strong>Thanks! We got your request.</strong> Dee will email you within 1 business day from " + deeLink + ".");
          form.reset();
        } else {
          showStatus("error", "<strong>Sorry, your request could not be sent.</strong> Please email Dee at " + deeLink + " and we'll get you started.");
        }
      }).catch(function () {
        showStatus("error", "<strong>Sorry, your request could not be sent.</strong> Please check your connection, or email Dee at " + deeLink + ".");
      }).then(function () {
        button.disabled = false;
        button.textContent = label;
      });
    });
  }
})();
