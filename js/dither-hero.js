/**
 * Live 1-Bit Bayer 4x4 Ordered-Dither Light Field
 * Renders a soft volumetric monochrome light gradient converted into crisp
 * 1-bit dither pixels behind the hero without blocking readability.
 */
(function () {
  var canvas = document.getElementById("hero-dither-canvas");
  if (!canvas) return;

  var ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return;

  // Normalized 4x4 Bayer threshold matrix (0..15 mapped to 0..1)
  var BAYER_4 = [
     0 / 16,  8 / 16,  2 / 16, 10 / 16,
    12 / 16,  4 / 16, 14 / 16,  6 / 16,
     3 / 16, 11 / 16,  1 / 16,  9 / 16,
    15 / 16,  7 / 16, 13 / 16,  5 / 16
  ];

  var PIXEL_SCALE = 4;
  var width = 0;
  var height = 0;
  var imageData = null;

  var targetX = 0.72;
  var targetY = 0.44;
  var lightX = 0.72;
  var lightY = 0.44;
  var time = 0;
  var isVisible = true;
  var rafId = null;

  var reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    var rect = canvas.parentElement.getBoundingClientRect();
    width = Math.max(80, Math.floor(rect.width / PIXEL_SCALE));
    height = Math.max(60, Math.floor(rect.height / PIXEL_SCALE));
    canvas.width = width;
    canvas.height = height;
    imageData = ctx.createImageData(width, height);
    renderFrame();
  }

  function renderFrame() {
    if (!imageData) return;
    var data = imageData.data;

    // Gentle ambient drift so the light feels alive even when the pointer is still
    var driftX = reduceMotion ? 0 : Math.sin(time * 0.45) * 0.035;
    var driftY = reduceMotion ? 0 : Math.cos(time * 0.35) * 0.03;

    var lx = (lightX + driftX) * width;
    var ly = (lightY + driftY) * height;
    var maxRadius = Math.max(width, height) * 0.62;

    // Secondary subtle horizon light from lower-right
    var sx = width * 0.88;
    var sy = height * 0.82;
    var secRadius = Math.max(width, height) * 0.45;

    for (var y = 0; y < height; y++) {
      var by = (y & 3) << 2;
      var dy = y - ly;
      var sdy = y - sy;

      for (var x = 0; x < width; x++) {
        var dx = x - lx;
        var dist = Math.sqrt(dx * dx + dy * dy);
        var falloff = Math.max(0, 1 - dist / maxRadius);
        var primary = falloff * falloff * 0.72;

        var sdx = x - sx;
        var sdist = Math.sqrt(sdx * sdx + sdy * sdy);
        var sfalloff = Math.max(0, 1 - sdist / secRadius);
        var secondary = sfalloff * sfalloff * 0.24;

        // Keep left typography zone darker for effortless contrast
        var leftMask = Math.min(1, Math.max(0.18, (x / width) * 1.15));
        var intensity = Math.min(0.88, (primary + secondary) * leftMask);

        var threshold = BAYER_4[by + (x & 3)];
        var on = intensity > threshold;

        var idx = (y * width + x) * 4;
        if (on) {
          data[idx] = 242;
          data[idx + 1] = 241;
          data[idx + 2] = 236;
        } else {
          data[idx] = 0;
          data[idx + 1] = 0;
          data[idx + 2] = 0;
        }
        data[idx + 3] = 255;
      }
    }

    ctx.putImageData(imageData, 0, 0);
  }

  function tick() {
    if (!isVisible || reduceMotion) {
      rafId = null;
      return;
    }

    time += 0.025;
    lightX += (targetX - lightX) * 0.06;
    lightY += (targetY - lightY) * 0.06;
    renderFrame();
    rafId = window.requestAnimationFrame(tick);
  }

  function startLoop() {
    if (reduceMotion || rafId !== null) return;
    rafId = window.requestAnimationFrame(tick);
  }

  var hero = canvas.closest(".hero");
  if (hero && !reduceMotion) {
    hero.addEventListener("pointermove", function (e) {
      var rect = hero.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetX = Math.min(0.95, Math.max(0.2, (e.clientX - rect.left) / rect.width));
      targetY = Math.min(0.9, Math.max(0.1, (e.clientY - rect.top) / rect.height));
    });

    hero.addEventListener("pointerleave", function () {
      targetX = 0.72;
      targetY = 0.44;
    });
  }

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        isVisible = entries[0].isIntersecting;
        if (isVisible) {
          startLoop();
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);
  }

  window.addEventListener("resize", resize);
  resize();
  startLoop();
})();
