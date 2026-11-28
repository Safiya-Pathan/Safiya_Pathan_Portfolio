// Textures painted on canvas at load: no image downloads for materials.
import * as THREE from 'three';

const cache = new Map();
const memo = (key, make) => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
};

function paint(w, h, draw, { repeat = null, srgb = true } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  return t;
}

// Small seeded random so textures look the same on every visit.
function rng(seed = 1) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function grain(g, w, h, base, lines, r, tone) {
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < lines; i++) {
    const y = r() * h;
    const a = 0.08 + r() * 0.22;
    g.strokeStyle = `rgba(${tone[0] + r() * 25},${tone[1] + r() * 15},${tone[2]},${a})`;
    g.lineWidth = 0.6 + r() * 2.4;
    g.beginPath();
    const ph = r() * 10;
    for (let x = 0; x <= w; x += 24) g.lineTo(x, y + Math.sin(x * 0.006 + ph) * 6 + Math.sin(x * 0.03 + ph) * 1.5);
    g.stroke();
  }
}


// The circled arrow icon, drawn on canvas to match the site's SVG icon.
function circleArrow(g, x, y, r, color, lw = 2) {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = lw;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.stroke();
  const k = r * 0.42;
  g.beginPath();
  g.moveTo(x - k, y + k);
  g.lineTo(x + k, y - k);
  g.moveTo(x - k * 0.3, y - k);
  g.lineTo(x + k, y - k);
  g.lineTo(x + k, y + k * 0.3);
  g.stroke();
  g.restore();
}

function chevron(g, x, y, s, color, lw = 3) {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = lw;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(x - s * 0.35, y - s * 0.6);
  g.lineTo(x + s * 0.35, y);
  g.lineTo(x - s * 0.35, y + s * 0.6);
  g.stroke();
  g.restore();
}

export const walnut = () =>
  memo('walnut', () =>
    paint(1024, 512, (g, w, h) => {
      const r = rng(7);
      grain(g, w, h, '#4b2d1c', 320, r, [24, 12, 6]);
      const sheen = g.createLinearGradient(0, 0, w, h);
      sheen.addColorStop(0, 'rgba(255,190,140,0.06)');
      sheen.addColorStop(1, 'rgba(0,0,0,0.08)');
      g.fillStyle = sheen;
      g.fillRect(0, 0, w, h);
    }, { repeat: [1, 1] })
  );

export const oakFloor = () =>
  memo('oak', () =>
    paint(1024, 1024, (g, w, h) => {
      const r = rng(11);
      const plankH = h / 8;
      for (let row = 0; row < 8; row++) {
        let x = -r() * 300;
        while (x < w) {
          const len = 380 + r() * 300;
          const shade = 150 + r() * 30;
          g.save();
          g.beginPath();
          g.rect(x, row * plankH, len, plankH);
          g.clip();
          grain(g, w, h, `rgb(${shade},${shade * 0.72},${shade * 0.5})`, 0, r, [0, 0, 0]);
          for (let i = 0; i < 26; i++) {
            const y = row * plankH + r() * plankH;
            g.strokeStyle = `rgba(90,55,30,${0.08 + r() * 0.15})`;
            g.lineWidth = 0.5 + r() * 1.5;
            g.beginPath();
            g.moveTo(x, y);
            g.bezierCurveTo(x + len * 0.3, y + (r() - 0.5) * 6, x + len * 0.6, y + (r() - 0.5) * 6, x + len, y);
            g.stroke();
          }
          g.restore();
          g.strokeStyle = 'rgba(40,25,15,0.55)';
          g.lineWidth = 2;
          g.strokeRect(x, row * plankH, len, plankH);
          x += len;
        }
      }
    }, { repeat: [2.5, 2.5] })
  );

export const concrete = () =>
  memo('concrete', () =>
    paint(1024, 1024, (g, w, h) => {
      const r = rng(3);
      g.fillStyle = '#9a8c95';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) {
        const x = r() * w, y = r() * h, rad = 40 + r() * 160;
        const grd = g.createRadialGradient(x, y, 0, x, y, rad);
        const v = r() > 0.5 ? 255 : 0;
        grd.addColorStop(0, `rgba(${v},${v},${v},${0.03 + r() * 0.05})`);
        grd.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = grd;
        g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
      for (let i = 0; i < 9000; i++) {
        g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '20,20,25'},${r() * 0.12})`;
        g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
      }
    }, { repeat: [2, 1.4] })
  );

export const fur = () =>
  memo('fur', () =>
    paint(512, 256, (g, w, h) => {
      const r = rng(5);
      g.fillStyle = '#9a948f';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 14; i++) {
        const x = (i / 14) * w + r() * 10;
        g.fillStyle = `rgba(55,50,48,${0.45 + r() * 0.25})`;
        g.beginPath();
        g.moveTo(x, 0);
        g.bezierCurveTo(x + 14, h * 0.3, x - 10, h * 0.6, x + 6, h * 0.62);
        g.lineTo(x + 16, h * 0.62);
        g.bezierCurveTo(x + 4, h * 0.5, x + 26, h * 0.3, x + 18, 0);
        g.fill();
      }
      const belly = g.createLinearGradient(0, h * 0.55, 0, h);
      belly.addColorStop(0, 'rgba(240,236,230,0)');
      belly.addColorStop(0.35, 'rgba(240,236,230,0.95)');
      g.fillStyle = belly;
      g.fillRect(0, h * 0.55, w, h * 0.45);
      for (let i = 0; i < 5000; i++) {
        g.strokeStyle = `rgba(${r() > 0.5 ? '255,255,255' : '30,28,26'},${r() * 0.15})`;
        const x = r() * w, y = r() * h;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + 1, y + 4);
        g.stroke();
      }
    })
  );

// ---------- labels and signs ----------

export const cokeLabel = () =>
  memo('coke2', () =>
    paint(1024, 512, (g, w, h) => {
      // brushed silver all the way round
      const grd = g.createLinearGradient(0, 0, w, 0);
      for (let i = 0; i <= 10; i++) grd.addColorStop(i / 10, i % 2 ? '#eceef1' : '#c9ccd2');
      g.fillStyle = grd;
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 2) {
        g.fillStyle = `rgba(255,255,255,${0.03 + ((y * 7) % 5) * 0.01})`;
        g.fillRect(0, y, w, 1);
      }
      // faint silver swirls
      g.strokeStyle = 'rgba(255,255,255,0.55)';
      g.lineWidth = 5;
      for (const [x, y, r] of [[150, 120, 40], [210, 160, 26], [660, 110, 46], [720, 150, 28], [430, 400, 36]]) {
        g.beginPath();
        g.arc(x, y, r, 0.3, Math.PI * 1.6);
        g.stroke();
      }
      // text runs up the can, as on the real one: "Diet" in black, "Coke" in red
      for (const cx of [300, 812]) {
        g.save();
        g.translate(cx, h - 40);
        g.rotate(-Math.PI / 2);
        g.fillStyle = '#c8102e';
        g.font = 'italic 700 205px "Brush Script MT", "Segoe Script", cursive';
        g.fillText('Coke', 0, 0);
        g.fillStyle = '#1a1a1a';
        g.font = 'italic 800 92px "Brush Script MT", "Segoe Script", cursive';
        g.fillText('Diet', 160, -150);
        g.restore();
      }
      g.fillStyle = 'rgba(60,60,60,0.7)';
      g.font = '500 14px Arial';
      g.fillText('12 FL OZ (355 mL)', 230, h - 12);
    })
  );

export const lampShade = () =>
  memo('shade', () =>
    paint(1024, 384, (g, w, h) => {
      g.fillStyle = '#f6f1ea';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#c8102e';
      g.font = 'italic 700 80px Georgia, serif';
      g.fillText('Diet', 150, 150);
      g.font = 'italic 700 150px "Brush Script MT", "Segoe Script", cursive';
      g.fillText('Coke', 110, 300);
      g.fillStyle = 'rgba(200,16,46,0.12)';
      g.fillRect(0, h - 20, w, 20);
    })
  );

export const neon = () =>
  memo('neon', () =>
    paint(1024, 256, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.font = 'italic 400 84px "Segoe Script", "Brush Script MT", cursive';
      g.textBaseline = 'middle';
      g.shadowColor = '#ff5fd2';
      for (const [blur, col] of [[40, '#ff4fd0'], [18, '#ff8be2'], [0, '#ffe6fa']]) {
        g.shadowBlur = blur;
        g.fillStyle = col;
        g.fillText('Dream. Plan. Build. ♡', 30, h / 2);
      }
    })
  );

export const plaque = () =>
  memo('plaque', () =>
    paint(512, 256, (g, w, h) => {
      g.fillStyle = '#e9c77b';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#8a6420';
      g.lineWidth = 8;
      g.strokeRect(10, 10, w - 20, h - 20);
      g.fillStyle = '#5a3b0c';
      g.textAlign = 'center';
      g.font = '600 46px Georgia, serif';
      g.fillText("Grandma's", w / 2, 108);
      g.fillText('Lesson', w / 2, 168);
      g.font = '500 24px Georgia, serif';
      g.fillText('SAVE · WAIT · GROW', w / 2, 218);
    })
  );

export const bookSpine = (title, color, text = '#efe6d6') =>
  memo(`book-${title}`, () =>
    paint(512, 96, (g, w, h) => {
      g.fillStyle = color;
      g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,255,255,0.08)';
      g.fillRect(0, 6, w, 4);
      g.fillRect(0, h - 10, w, 4);
      g.fillStyle = text;
      g.font = '500 40px Georgia, serif';
      g.textBaseline = 'middle';
      g.fillText(title, 28, h / 2 + 2);
    })
  );

export const whiteboard = () =>
  memo('whiteboard', () =>
    paint(760, 1000, (g, w, h) => {
      g.fillStyle = '#f5f2ee';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#2e2a3a';
      g.font = '600 112px "Segoe Print", "Comic Sans MS", cursive';
      ['BIG', 'DREAMS', 'BIGGER', 'PLANS'].forEach((t, i) => g.fillText(t, 70, 190 + i * 150));
      g.fillStyle = '#c8457a';
      g.font = '400 90px "Segoe UI Symbol", sans-serif';
      g.fillText('♡', 540, 640);
      g.strokeStyle = '#7a4fc9';
      g.lineWidth = 6;
      g.lineCap = 'round';
      g.beginPath(); g.moveTo(70, 700); g.bezierCurveTo(250, 690, 420, 720, 640, 700); g.stroke();
      g.fillStyle = '#3d3550';
      g.font = '500 40px "Segoe Print", "Comic Sans MS", cursive';
      ['dream · plan · build', '☑ smart parking demo', '☐ e-voting: verification'].forEach((t, i) => g.fillText(t, 70, 790 + i * 62));
      g.save();
      g.translate(500, 40);
      g.rotate(0.08);
      g.fillStyle = '#ffe27a';
      g.fillRect(0, 0, 200, 150);
      g.fillStyle = '#3d3200';
      g.font = '500 30px "Segoe Print", cursive';
      g.fillText('be kind,', 24, 62);
      g.fillText('be curious', 24, 112);
      g.restore();
    })
  );

export const resumePaper = () =>
  memo('resume', () =>
    paint(600, 800, (g, w, h) => {
      g.fillStyle = '#fbfaf6';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#1e1b22';
      g.font = '600 46px Georgia, serif';
      g.fillText('Safiya Pathan', 50, 100);
      g.fillStyle = '#8a1538';
      g.font = '500 22px Inter, Arial';
      g.font = '800 22px Inter, Arial';
      g.fillText('RESUME · E&TC ENGINEER', 52, 140);
      g.fillStyle = 'rgba(30,27,34,0.25)';
      for (let i = 0; i < 18; i++) g.fillRect(52, 200 + i * 30, 300 + ((i * 97) % 180), 9);
    })
  );

// ---------- monitor screens ----------

export const vscodeScreen = () =>
  memo('vscode', () =>
    paint(1024, 640, (g, w, h) => {
      g.fillStyle = '#1e1e1e';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#252526';
      g.fillRect(0, 30, 190, h);
      g.fillStyle = '#333';
      g.fillRect(0, 0, w, 30);
      g.fillStyle = '#2d2d2d';
      g.fillRect(190, 30, w, 34);
      g.fillStyle = '#1e1e1e';
      g.fillRect(190, 30, 200, 34);
      g.font = '15px Consolas, monospace';
      g.fillStyle = '#ccc';
      g.fillText('smart_parking.ino', 215, 52);
      ['EXPLORER', '▾ SMART-PARKING', '   smart_parking.ino', '   sensors.h', '   wifi_config.h', '▸ rfid-attendance', '▸ e-voting'].forEach((t, i) => {
        g.fillStyle = i === 2 ? '#fff' : '#9d9d9d';
        g.fillText(t, 14, 60 + i * 26);
      });
      const code = [
        [['#c586c0', '#include '], ['#ce9178', '<ESP8266WiFi.h>']],
        [['#c586c0', '#define '], ['#4fc1ff', 'TRIG '], ['#b5cea8', 'D5']],
        [['#c586c0', '#define '], ['#4fc1ff', 'ECHO '], ['#b5cea8', 'D6']],
        [],
        [['#569cd6', 'const int '], ['#9cdcfe', 'SLOTS '], ['#d4d4d4', '= '], ['#b5cea8', '4'], ['#d4d4d4', ';']],
        [['#569cd6', 'bool '], ['#9cdcfe', 'occupied'], ['#d4d4d4', '[SLOTS];']],
        [],
        [['#569cd6', 'float '], ['#dcdcaa', 'readDistanceCm'], ['#d4d4d4', '(int slot) {']],
        [['#d4d4d4', '  '], ['#dcdcaa', 'digitalWrite'], ['#d4d4d4', '(TRIG, HIGH);']],
        [['#d4d4d4', '  '], ['#dcdcaa', 'delayMicroseconds'], ['#d4d4d4', '('], ['#b5cea8', '10'], ['#d4d4d4', ');']],
        [['#d4d4d4', '  '], ['#569cd6', 'long '], ['#9cdcfe', 't '], ['#d4d4d4', '= '], ['#dcdcaa', 'pulseIn'], ['#d4d4d4', '(ECHO, HIGH);']],
        [['#d4d4d4', '  '], ['#c586c0', 'return '], ['#9cdcfe', 't '], ['#d4d4d4', '* '], ['#b5cea8', '0.0343 '], ['#d4d4d4', '/ '], ['#b5cea8', '2'], ['#d4d4d4', ';']],
        [['#d4d4d4', '}']],
        [],
        [['#569cd6', 'void '], ['#dcdcaa', 'loop'], ['#d4d4d4', '() {']],
        [['#d4d4d4', '  '], ['#c586c0', 'for '], ['#d4d4d4', '(int s = 0; s < SLOTS; s++)']],
        [['#d4d4d4', '    occupied[s] = '], ['#dcdcaa', 'readDistanceCm'], ['#d4d4d4', '(s) < '], ['#b5cea8', '15'], ['#d4d4d4', ';']],
        [['#d4d4d4', '  '], ['#dcdcaa', 'publishStatus'], ['#d4d4d4', '(occupied);']],
        [['#d4d4d4', '}']]
      ];
      g.font = '16px Consolas, monospace';
      code.forEach((line, i) => {
        const y = 95 + i * 25;
        g.fillStyle = '#858585';
        g.fillText(String(i + 1).padStart(2, ' '), 205, y);
        let x = 250;
        for (const [col, txt] of line) {
          g.fillStyle = col;
          g.fillText(txt, x, y);
          x += g.measureText(txt).width;
        }
      });
      g.fillStyle = '#007acc';
      g.fillRect(0, h - 24, w, 24);
      g.fillStyle = '#fff';
      g.font = '13px Consolas, monospace';
      g.fillText('⎇ main   ✓ Compiled · NodeMCU 1.0 (ESP-12E)', 12, h - 8);
    })
  );

export const dashScreen = () =>
  memo('dash', () =>
    paint(1024, 640, (g, w, h) => {
      g.fillStyle = '#121019';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#e8e2f5';
      g.font = '600 24px Inter, Arial';
      g.fillText('Roadmap · 2026', 32, 50);
      g.font = '14px Inter, Arial';
      g.fillStyle = '#8f87a8';
      g.fillText('Q1        Q2        Q3        Q4', 260, 50);
      const rows = [['Smart Parking', 0, 0.35, '#9b7bff'], ['RFID Attendance', 0.1, 0.4, '#47c1b0'], ['E-Voting', 0.3, 0.85, '#ff6fae'], ['Internship', 0.5, 1, '#ffb45c'], ['Artistry Coded', 0, 1, '#c9a7ff']];
      rows.forEach(([n, a, b, c], i) => {
        const y = 80 + i * 40;
        g.fillStyle = '#c9c2dc';
        g.fillText(n, 32, y + 18);
        g.fillStyle = '#221e2e';
        g.fillRect(250, y, 720, 26);
        g.fillStyle = c;
        g.fillRect(250 + a * 720, y, (b - a) * 720, 26);
      });
      g.fillStyle = '#e8e2f5';
      g.font = '600 20px Inter, Arial';
      g.fillText('Slot occupancy · live', 32, 330);
      g.strokeStyle = '#9b7bff';
      g.lineWidth = 3;
      g.beginPath();
      for (let i = 0; i <= 60; i++) {
        const x = 32 + i * 7.5, y = 520 - (Math.sin(i * 0.35) * 0.5 + 0.5) * 120 - Math.sin(i * 0.11) * 30;
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.stroke();
      g.fillStyle = 'rgba(155,123,255,0.15)';
      g.lineTo(482, 600);
      g.lineTo(32, 600);
      g.fill();
      [['4', 'slots'], ['50+', 'deliveries'], ['8.5', 'GPA'], ['₹4,670', 'raised']].forEach(([v, l], i) => {
        const x = 540 + (i % 2) * 230, y = 340 + Math.floor(i / 2) * 140;
        g.fillStyle = '#1c1828';
        g.fillRect(x, y, 210, 120);
        g.fillStyle = '#fff';
        g.font = '600 40px Inter, Arial';
        g.fillText(v, x + 20, y + 62);
        g.fillStyle = '#8f87a8';
        g.font = '16px Inter, Arial';
        g.fillText(l, x + 20, y + 96);
      });
    })
  );

export const wallpaper = () =>
  memo('wall', () =>
    paint(512, 256, (g, w, h) => {
      const grd = g.createLinearGradient(0, 0, 0, h);
      grd.addColorStop(0, '#2a1d4d');
      grd.addColorStop(0.6, '#a35a8c');
      grd.addColorStop(1, '#f0a26b');
      g.fillStyle = grd;
      g.fillRect(0, 0, w, h);
    })
  );

export const boardTitle = (text) =>
  memo(`title-${text}`, () =>
    paint(1024, 128, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#2a2230';
      g.font = 'italic 500 64px Georgia, serif';
      g.textBaseline = 'middle';
      g.fillText(text, 20, h / 2);
    })
  );

// Centre monitor: a preview of the projects app (the full app opens as an overlay when focused).
export const projectsScreen = (projects) =>
  memo('projects', () =>
    paint(2048, 848, (g, w, h) => {
      const bg = g.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#1a1330');
      bg.addColorStop(1, '#3a1f4d');
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,255,255,0.06)';
      g.fillRect(0, 0, w, 64);
      ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => {
        g.fillStyle = c;
        g.beginPath();
        g.arc(40 + i * 34, 32, 11, 0, Math.PI * 2);
        g.fill();
      });
      g.fillStyle = '#d9cff0';
      g.font = '500 28px Inter, Arial';
      g.fillText('safiya — projects', 160, 42);
      g.fillStyle = '#ffffff';
      g.font = 'italic 400 88px Georgia, serif';
      g.fillText('Things I’ve built', 90, 210);
      g.fillStyle = '#b9acd8';
      g.font = '400 32px Inter, Arial';
      g.fillText('Embedded systems · IoT · Web · A small venture', 94, 266);
      projects.forEach((p, i) => {
        const x = 90 + i * 480, y = 340;
        g.fillStyle = 'rgba(255,255,255,0.07)';
        g.fillRect(x, y, 440, 400);
        g.fillStyle = ['#9b7bff', '#47c1b0', '#ff6fae', '#ffb45c'][i % 4];
        g.fillRect(x, y, 440, 8);
        g.fillStyle = '#9d93b8';
        g.font = '500 24px Inter, Arial';
        g.fillText(`${p.tag}  ·  ${p.year}`.toUpperCase(), x + 30, y + 64);
        g.fillStyle = '#ffffff';
        g.font = '600 40px Inter, Arial';
        g.fillText(p.title, x + 30, y + 124);
        g.fillStyle = '#cfc6e6';
        g.font = '400 27px Inter, Arial';
        const words = p.summary.split(' ');
        let line = '', ly = y + 182;
        for (const wd of words) {
          if (g.measureText(line + wd).width > 380) {
            g.fillText(line, x + 30, ly);
            line = '';
            ly += 40;
          }
          line += wd + ' ';
        }
        g.fillText(line, x + 30, ly);
      });
      g.fillStyle = '#ffffff';
      g.font = '500 30px Inter, Arial';
      g.fillText('Click the screen to open', w - 470, h - 40);
      chevron(g, w - 92, h - 50, 22, '#ffffff', 3.5);
    })
  );

export const keycaps = () =>
  memo('keys', () =>
    paint(1024, 320, (g, w, h) => {
      g.fillStyle = '#16121d';
      g.fillRect(0, 0, w, h);
      const rows = 5, cols = 15;
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const x = 14 + c * 66.5, y = 14 + r * 60;
          const wide = r === 4 && c >= 4 && c <= 9;
          if (r === 4 && c > 4 && c <= 9) continue;
          g.fillStyle = '#2a2433';
          g.fillRect(x, y, wide ? 66.5 * 6 - 8 : 58, 52);
          g.strokeStyle = 'rgba(176,120,255,0.9)';
          g.lineWidth = 2;
          g.strokeRect(x, y, wide ? 66.5 * 6 - 8 : 58, 52);
        }
    })
  );

export const moonSurface = () =>
  memo('moon', () =>
    paint(512, 256, (g, w, h) => {
      g.fillStyle = '#fff1d6';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) {
        const x = (i * 97) % w, y = (i * 61) % h, r = 4 + ((i * 13) % 18);
        const grd = g.createRadialGradient(x, y, 0, x, y, r);
        grd.addColorStop(0, 'rgba(200,170,120,0.45)');
        grd.addColorStop(1, 'rgba(200,170,120,0)');
        g.fillStyle = grd;
        g.fillRect(x - r, y - r, r * 2, r * 2);
      }
    })
  );

export const chatScreen = () =>
  memo('chat', () =>
    paint(640, 1024, (g, w, h) => {
      g.fillStyle = '#17141f';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#211c2c';
      g.fillRect(0, 0, w, 90);
      g.fillStyle = '#e8e2f5';
      g.font = '600 30px Inter, Arial';
      g.fillText('Figma · Artistry Coded', 30, 58);
      const cols = ['#c9a7ff', '#ff9ccf', '#ffd27a', '#8fd6c8'];
      for (let i = 0; i < 6; i++) {
        const y = 130 + i * 145;
        g.fillStyle = '#26202f';
        g.fillRect(30, y, w - 60, 120);
        g.fillStyle = cols[i % 4];
        g.fillRect(50, y + 20, 80, 80);
        g.fillStyle = '#d7cfea';
        g.fillRect(150, y + 30, 260 + ((i * 53) % 120), 18);
        g.fillStyle = '#8f87a8';
        g.fillRect(150, y + 68, 180 + ((i * 31) % 140), 14);
      }
    })
  );

// Right monitor: a browser showing the formal portfolio site (click opens portfolio.html).
export const formalScreen = () =>
  memo('formal', () =>
    paint(1024, 640, (g, w, h) => {
      // browser chrome
      g.fillStyle = '#2a2433';
      g.fillRect(0, 0, w, 74);
      ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => {
        g.fillStyle = c;
        g.beginPath();
        g.arc(24 + i * 24, 20, 7, 0, Math.PI * 2);
        g.fill();
      });
      g.fillStyle = '#f6f2ee';
      g.beginPath();
      g.roundRect(100, 6, 250, 30, [10, 10, 0, 0]);
      g.fill();
      g.fillStyle = '#2a2433';
      g.font = '500 15px Inter, Arial';
      g.fillText('Safiya Pathan · Portfolio', 118, 27);
      g.fillStyle = '#f6f2ee';
      g.fillRect(0, 36, w, 38);
      g.fillStyle = '#e4ddd6';
      g.beginPath();
      g.roundRect(70, 42, w - 140, 26, 13);
      g.fill();
      g.fillStyle = '#5b5263';
      g.font = '15px Inter, Arial';
      g.fillText('🔒  safiya-pathan.portfolio/formal', 88, 60);
      // page
      g.fillStyle = '#fbf8f4';
      g.fillRect(0, 74, w, h - 74);
      g.fillStyle = '#1d1622';
      g.font = '600 18px Georgia, serif';
      g.fillText('Safiya Pathan', 40, 112);
      g.fillStyle = '#6d6078';
      g.font = '500 14px Inter, Arial';
      ['About', 'Experience', 'Projects', 'Achievements', 'Contact'].forEach((t, i) => g.fillText(t, 520 + i * 98, 110));
      g.fillStyle = '#e8e1da';
      g.fillRect(40, 128, w - 80, 1);
      g.fillStyle = '#8a3fc0';
      g.font = '600 15px Inter, Arial';
      g.fillText('FORMAL PORTFOLIO', 40, 182);
      g.fillStyle = '#1d1622';
      g.font = '500 66px Georgia, serif';
      g.fillText('Safiya Pathan', 40, 252);
      g.fillStyle = '#5b5263';
      g.font = '22px Inter, Arial';
      g.fillText('E&TC Engineer · Embedded & IoT · Business development', 40, 294);
      g.fillStyle = '#1d1622';
      g.beginPath();
      g.roundRect(40, 322, 190, 46, 23);
      g.fill();
      g.fillStyle = '#ffffff';
      g.font = '600 17px Inter, Arial';
      g.fillText('View portfolio', 62, 351);
      chevron(g, 202, 345, 14, '#ffffff', 2.5);
      g.strokeStyle = '#1d1622';
      g.lineWidth = 2;
      g.beginPath();
      g.roundRect(246, 322, 150, 46, 23);
      g.stroke();
      g.fillStyle = '#1d1622';
      g.font = '800 17px Inter, Arial';
      g.fillText('RESUME', 286, 351);
      // portrait placeholder card and section cards
      const grd = g.createLinearGradient(720, 150, 980, 380);
      grd.addColorStop(0, '#d8c4ef');
      grd.addColorStop(1, '#f5c6d8');
      g.fillStyle = grd;
      g.beginPath();
      g.roundRect(730, 150, 250, 220, 18);
      g.fill();
      g.fillStyle = 'rgba(29,22,34,0.75)';
      g.font = 'italic 500 26px Georgia, serif';
      g.fillText('8.5 GPA · 2027', 760, 340);
      ['Experience', 'Projects', 'Achievements', 'Skills'].forEach((t, i) => {
        const x = 40 + i * 240;
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.roundRect(x, 410, 220, 160, 14);
        g.fill();
        g.strokeStyle = '#ebe4dd';
        g.lineWidth = 1.5;
        g.stroke();
        g.fillStyle = '#8a3fc0';
        g.fillRect(x + 20, 432, 36, 4);
        g.fillStyle = '#1d1622';
        g.font = '500 22px Georgia, serif';
        g.fillText(t, x + 20, 470);
        g.fillStyle = '#d9d1c9';
        for (let k = 0; k < 3; k++) g.fillRect(x + 20, 492 + k * 22, 160 - k * 30, 8);
      });
      g.fillStyle = '#8a3fc0';
      g.font = '600 17px Inter, Arial';
      g.fillText('Click to open the formal portfolio', w - 360, h - 26);
      circleArrow(g, w - 44, h - 32, 11, '#8a3fc0', 2);
    })
  );
