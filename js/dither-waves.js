/**
 * Subtle Irregular-Wave 1-Bit Bayer Dither Background
 * Renders low-opacity organic dithered waves across the full viewport
 * that drift gently and respond to scroll position along the journey.
 */
(function () {
  var canvas = document.getElementById("page-dither-canvas");
  if (!canvas) return;

  var ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  var BAYER_4 = [
     0 / 16,  8 / 16,  2 / 16, 10 / 16,
    12 / 16,  4 / 16, 14 / 16,  6 / 16,
     3 / 16, 11 / 16,  1 / 16,  9 / 16,
    15 / 16,  7 / 16, 13 / 16,  5 / 16
  ];

  var PIXEL_SCALE = 5;
  var width = 0;
  var height = 0;
  var imageData = null;

  var time = 0;
  var scrollY = window.scrollY || 0;
  var targetScrollY = scrollY;
  var lastFrameMs = 0;
  var rafId = null;

  var reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    width = Math.max(96, Math.floor(window.innerWidth / PIXEL_SCALE));
    height = Math.max(72, Math.floor(window.innerHeight / PIXEL_SCALE));
    canvas.width = width;
    canvas.height = height;
    imageData = ctx.createImageData(width, height);
    renderFrame();
  }

  function renderFrame() {
    if (!imageData) return;
    var data = imageData.data;
    var sp = scrollY * 0.0024;
    var t = reduceMotion ? 0 : time;

    for (var y = 0; y < height; y++) {
      var ny = y / height;
      var by = (y & 3) << 2;

      for (var x = 0; x < width; x++) {
        var nx = x / width;

        // Three non-harmonic wave octaves creating irregular, flowing ribbons
        var w1 = Math.sin(nx * 4.3 + ny * 2.4 + sp + t * 0.28);
        var w2 = Math.sin(nx * 2.7 - ny * 4.9 + sp * 0.68 - t * 0.21) * 0.62;
        var w3 = Math.cos((nx * 5.8 + ny * 3.1) * 0.72 - sp * 1.15 + t * 0.16) * 0.44;

        var ridge = (w1 + w2 + w3) * 0.48;
        // Soft crest isolation so black space separates organic dither waves
        var intensity = Math.max(0, Math.min(0.82, (ridge - 0.06) * 0.85));
        var threshold = BAYER_4[by + (x & 3)];

        var idx = (y * width + x) * 4;
        if (intensity > threshold) {
          data[idx] = 242;
          data[idx + 1] = 241;
          data[idx + 2] = 236;
          data[idx + 3] = 255;
        } else {
          data[idx] = 0;
          data[idx + 1] = 0;
          data[idx + 2] = 0;
          data[idx + 3] = 0;
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);
  }

  function tick(now) {
    if (reduceMotion) {
      rafId = null;
      return;
    }

    // Cap at ~24fps so background waves stay lightweight on CPU/battery
    if (now - lastFrameMs >= 42) {
      lastFrameMs = now;
      time += 0.032;
      scrollY += (targetScrollY - scrollY) * 0.14;
      renderFrame();
    }

    rafId = window.requestAnimationFrame(tick);
  }

  window.addEventListener(
    "scroll",
    function () {
      targetScrollY = window.scrollY || 0;
      if (reduceMotion) {
        scrollY = targetScrollY;
        renderFrame();
      }
    },
    { passive: true }
  );

  window.addEventListener("resize", resize);
  resize();

  if (!reduceMotion) {
    rafId = window.requestAnimationFrame(tick);
  }
})();
