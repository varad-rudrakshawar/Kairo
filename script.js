(function () {
  "use strict";

  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- starfield ----------
  var canvas = document.getElementById("stars");
  if (canvas && !prefersReduced) {
    var ctx = canvas.getContext("2d");
    var stars = [];
    var shooting = [];
    var dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
    }

    function seed() {
      stars = [];
      var count = Math.floor((window.innerWidth * window.innerHeight) / 9000);
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random(),
          y: Math.random(),
          r: Math.random() * 1.1 + 0.2,
          base: Math.random() * 0.5 + 0.15,
          phase: Math.random() * Math.PI * 2,
          speed: Math.random() * 0.9 + 0.3,
        });
      }
    }

    function spawnShootingStar() {
      shooting.push({
        x: Math.random() * 0.7 + 0.1,
        y: Math.random() * 0.3 + 0.05,
        len: Math.random() * 0.08 + 0.06,
        vel: Math.random() * 0.004 + 0.005,
        life: 1,
      });
    }

    var last = 0;
    function draw(now) {
      var t = now / 1000;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var twinkle = s.base + Math.sin(t * s.speed + s.phase) * 0.18;
        ctx.globalAlpha = Math.max(twinkle, 0.05);
        ctx.fillStyle = "#e8e6f0";
        ctx.beginPath();
        ctx.arc(s.x * canvas.width, s.y * canvas.height, s.r * dpr, 0, Math.PI * 2);
        ctx.fill();
      }

      for (var j = shooting.length - 1; j >= 0; j--) {
        var m = shooting[j];
        m.x += m.vel;
        m.life -= 0.012;
        if (m.life <= 0 || m.x > 1.2) {
          shooting.splice(j, 1);
          continue;
        }
        var x1 = m.x * canvas.width;
        var y1 = m.y * canvas.height;
        var x0 = x1 - m.len * canvas.width;
        var y0 = y1 - m.len * canvas.width * 0.35;
        var grad = ctx.createLinearGradient(x0, y0, x1, y1);
        grad.addColorStop(0, "rgba(232, 230, 240, 0)");
        grad.addColorStop(1, "rgba(199, 210, 254, " + (0.7 * m.life).toFixed(3) + ")");
        ctx.globalAlpha = 1;
        ctx.strokeStyle = grad;
        ctx.lineWidth = dpr;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      requestAnimationFrame(draw);
    }

    resize();
    seed();
    requestAnimationFrame(draw);

    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        resize();
        seed();
      }, 200);
    });

    setInterval(function () {
      if (Math.random() < 0.35) spawnShootingStar();
    }, 6000);
  }

  // ---------- reveal on scroll ----------
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal--visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 90 + "ms";
      observer.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("reveal--visible");
    });
  }

  // ---------- nav background ----------
  var nav = document.getElementById("nav");
  function onScroll() {
    if (window.scrollY > 24) {
      nav.classList.add("nav--scrolled");
    } else {
      nav.classList.remove("nav--scrolled");
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
