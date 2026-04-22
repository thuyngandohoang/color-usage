let img;
let colorData = [];

function preload() {
  img = loadImage('poster1.png');
}

function setup() {
  createCanvas(1200, 700);
  textFont('Arial');
  analyzeColors(img);
  colorMode(HSB, 360, 100, 100, 100); // keep HSB for drawing
  noLoop();
}

function draw() {
  background(0, 0, 95);

  let graphX = 140;
  let graphY = 80;
  let graphW = 900;
  let graphH = 500;

  drawHueBar(graphX, graphY, graphH);
  drawAxes(graphX, graphY, graphW, graphH);
  drawColorDots(graphX, graphY, graphW, graphH);

  fill(0);
  noStroke();
  textSize(20);
  textAlign(CENTER);
  text("Color Distribution by Hue and Percentage", graphX + graphW / 2, 40);
}

function analyzeColors(img) {
  img.loadPixels();

  let colorCounts = {};
  let step = 24;

  for (let y = 0; y < img.height; y++) {
    for (let x = 0; x < img.width; x++) {
      let index = (x + y * img.width) * 4;

      let r = img.pixels[index];
      let g = img.pixels[index + 1];
      let b = img.pixels[index + 2];
      let a = img.pixels[index + 3];

      if (a < 10) continue;

      let rr = Math.round(r / step) * step;
      let gg = Math.round(g / step) * step;
      let bb = Math.round(b / step) * step;

      rr = constrain(rr, 0, 255);
      gg = constrain(gg, 0, 255);
      bb = constrain(bb, 0, 255);

      let key = `${rr},${gg},${bb}`;
      colorCounts[key] = (colorCounts[key] || 0) + 1;
    }
  }

  let totalPixels = Object.values(colorCounts).reduce((sum, val) => sum + val, 0);

  colorMode(RGB, 255);

  colorData = Object.entries(colorCounts)
    .map(([key, count]) => {
      let parts = key.split(',').map(Number);
      let rgbColor = color(parts[0], parts[1], parts[2]);

      return {
        r: parts[0],
        g: parts[1],
        b: parts[2],
        hue: hue(rgbColor),
        sat: saturation(rgbColor),
        bri: brightness(rgbColor),
        percent: (count / totalPixels) * 100
      };
    })
    .sort((a, b) => b.percent - a.percent)
    .slice(0, 5);

  let topTotal = colorData.reduce((sum, c) => sum + c.percent, 0);
  for (let c of colorData) {
    c.percent = (c.percent / topTotal) * 100;
  }

  colorMode(HSB, 360, 100, 100, 100);
}

function drawHueBar(x, y, h) {
  noStroke();

  for (let i = 0; i < h; i++) {
    let hueVal = map(i, h, 0, 0, 360);
    fill(hueVal, 80, 90);
    rect(x - 40, y + i, 20, 1);
  }

  fill(0);
  textSize(12);
  textAlign(RIGHT, CENTER);
  text("Hue", x - 50, y + h / 2);
}

function drawAxes(x, y, w, h) {
  stroke(0);
  line(x, y, x, y + h);
  line(x, y + h, x + w, y + h);

  fill(0);
  noStroke();
  textSize(14);
  textAlign(CENTER, TOP);

  for (let p = 0; p <= 100; p += 10) {
    let xx = map(p, 0, 100, x, x + w);
    stroke(180);
    line(xx, y, xx, y + h);
    noStroke();
    fill(0);
    text(p + "%", xx, y + h + 10);
  }

  textSize(16);
  text("Percentage of Color Usage", x + w / 2, y + h + 40);

}

function drawColorDots(x, y, w, h) {
  let points = [];

  // create points from color data
  for (let c of colorData) {
    let px = map(c.percent, 0, 100, x, x + w);
    let py = map(c.hue, 0, 360, y + h, y);

    points.push({
      x: px,
      y: py,
      colorInfo: c
    });
  }

  // sort by hue so the shape is cleaner
  points.sort((a, b) => a.y - b.y);

  // dominant color = highest percentage
  let mainColor = colorData[0];

  // fill the shape with dominant color
  fill(
    mainColor.hue,
    max(30, mainColor.sat),
    max(30, mainColor.bri),
    35 // transparency
  );

  stroke(100);
  strokeWeight(2);

  beginShape();
  for (let p of points) {
    vertex(p.x, p.y);
  }
  endShape(CLOSE);

  // draw dots on top
  noStroke();
  for (let p of points) {
    let c = p.colorInfo;

    fill(
      c.hue,
      max(30, c.sat),
      max(30, c.bri)
    );

    ellipse(p.x, p.y, 20, 20);
  }
}
function keyPressed() {
  if (key === 's' || key === 'S') {
    saveCanvas('poster-graph', 'png');
  }
}