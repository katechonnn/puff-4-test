// ─── V4: SAND PARTICLES ───────────────────────────────────────────────────────
// Thousands of tiny particles drift with perlin noise at rest.
// Click scatters them outward, then they snap back as inflation deflates.
// Paste into editor.p5js.org and run.

const WORD        = "LEAVE ME ALONE";
const SAMPLE_STEP = 4;   // dense — lots of tiny points

let pts       = [];
let inflation = 0;
let dir       = 0;

function setup() {
  createCanvas(windowWidth, windowHeight);
  colorMode(RGB);
  sampleText();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  sampleText();
}

function sampleText() {
  const W  = windowWidth;
  const H  = windowHeight;
  const sz = min(W / (WORD.length * 0.72), 175);

  const c      = document.createElement('canvas');
  c.width      = W;
  c.height     = H;
  const ctx    = c.getContext('2d');
  ctx.fillStyle     = '#000';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle     = '#fff';
  ctx.font          = `bold ${sz}px Georgia, serif`;
  ctx.textAlign     = 'center';
  ctx.textBaseline  = 'middle';
  ctx.fillText(WORD, W / 2, H / 2);

  const px = ctx.getImageData(0, 0, W, H).data;
  pts = [];

  for (let x = 0; x < W; x += SAMPLE_STEP) {
    for (let y = 0; y < H; y += SAMPLE_STEP) {
      const i = (x + y * W) * 4;
      if (px[i] > 128) {
        pts.push({
          homeX:  x,
          homeY:  y,
          noiseX: random(10000),
          noiseY: random(10000),
          r:      random(0.8, 2.2),
          rBase:  random(220, 255),
          gBase:  random(160, 210),
          bBase:  random(70, 130),
          scX:    (random() - 0.5) * 2,
          scY:    (random() - 0.5) * 2,
          scDist: random(40, 130),
        });
      }
    }
  }
}

function mousePressed() {
  if (dir === 0) dir = 1;
}

function updateInflation() {
  const dt = deltaTime / 1000;
  if (dir === 1) {
    inflation = min(inflation + dt * 0.9, 1);
    if (inflation >= 1) dir = -1;
  } else if (dir === -1) {
    inflation = max(inflation - dt * 0.45, 0);
    if (inflation <= 0) dir = 0;
  }
}

function ease(t) {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
}

function draw() {
  updateInflation();

  background(18, 12, 7);

  const inf = ease(inflation);
  const t   = frameCount * 0.006;

  noStroke();

  for (const p of pts) {
    // idle perlin drift (fades when inflating)
    const driftAmt = (1 - inf) * 5;
    const dx = (noise(p.noiseX + t) - 0.5) * driftAmt;
    const dy = (noise(p.noiseY + t) - 0.5) * driftAmt;

    // scatter explosion
    const sx = p.scX * p.scDist * inf;
    const sy = p.scY * p.scDist * inf;

    const px = p.homeX + dx + sx;
    const py = p.homeY + dy + sy;

    // colour warms toward orange at peak
    const warmShift = inf * 30;
    fill(
      min(p.rBase + warmShift, 255),
      p.gBase - warmShift * 0.6,
      max(p.bBase - warmShift * 1.5, 20),
      lerp(185, 240, inf)
    );

    const r = p.r * lerp(1, 1.9, inf);
    circle(px, py, r * 2);
  }

  // vignette via drawingContext
  const g = drawingContext.createRadialGradient(
    width / 2, height / 2, height * 0.2,
    width / 2, height / 2, height * 0.85
  );
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(4,2,0,0.65)');
  drawingContext.fillStyle = g;
  drawingContext.fillRect(0, 0, width, height);

  // hint text
  if (inf < 0.02 && dir === 0) {
    noStroke();
    fill(210, 175, 115, abs(sin(frameCount * 0.03)) * 130);
    textAlign(CENTER, CENTER);
    textFont('Courier New');
    textSize(11);
    text('CLICK TO INFLATE', width / 2, height * 0.62);
  }
}