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
    var timeoutMs = 10000;
    function showStatus(kind, html) {
      status.className = "form-status " + kind;
      status.innerHTML = html;
      status.hidden = false;
    }
    function fieldValue(name) {
      var el = form.elements[name];
      return el && el.value ? String(el.value).trim() : "";
    }
    function offerEmailFallback() {
      var body = "Name: " + fieldValue("name") + "\n" +
        "Business: " + fieldValue("business") + "\n" +
        "Email: " + fieldValue("email");
      var mailto = "mailto:dee@gettruestarreviews.com" +
        "?subject=" + encodeURIComponent("New free month signup - TrueStar Reviews") +
        "&body=" + encodeURIComponent(body);
      showStatus("pending",
        "Our form is having trouble right now. Tap the button below to send your details by email, and Dee will reply within 1 business day." +
        '<p style="margin:10px 0 0"><a class="btn btn-gold" href="' + mailto + '">Send by email</a></p>');
      try {
        window.location.href = mailto;
      } catch (e) {}
    }
    var web3Endpoint = "https://api.web3forms.com/submit";
    var web3Key = "f1023fa4-e933-463f-b986-e21098e8d8fe";
    function postJSON(url, payload) {
      var controller = typeof window.AbortController === "function" ? new AbortController() : null;
      var timer = null;
      var options = {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(payload)
      };
      if (controller) {
        options.signal = controller.signal;
        timer = window.setTimeout(function () { controller.abort(); }, timeoutMs);
      }
      return fetch(url, options).then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (body) {
          if (timer) window.clearTimeout(timer);
          body = body || {};
          return {
            ok: response.ok && (body.success === true || body.success === "true"),
            message: String(body.message || "")
          };
        });
      }, function (err) {
        if (timer) window.clearTimeout(timer);
        throw err;
      });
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
      function done() {
        showStatus("success", "<strong>Thanks! We got your request.</strong> Dee will email you within 1 business day from " + deeLink + ".");
        form.reset();
      }
      var web3Data = {
        access_key: web3Key,
        subject: "New free month signup - TrueStar Reviews",
        from_name: "TrueStar Reviews website",
        name: data.name || "",
        business: data.business || "",
        email: data.email || "",
        botcheck: data._honey || ""
      };
      postJSON(web3Endpoint, web3Data).then(function (r) {
        if (r.ok) return "sent";
        throw new Error("web3forms failed");
      }).catch(function () {
        return postJSON(endpoint, data).then(function (r) {
          if (r.ok || /activat/i.test(r.message)) return "sent";
          throw new Error("formsubmit failed");
        });
      }).then(function () {
        done();
      }).catch(function () {
        offerEmailFallback();
      }).then(function () {
        button.disabled = false;
        button.textContent = label;
      });
    });
  }
})();
