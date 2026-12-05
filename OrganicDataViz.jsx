// OrganicDataViz.jsx
// Requires React 18 + ReactDOM 18 loaded as CDN globals (no Babel needed).
// Load with: <script src="OrganicDataViz.jsx"></script>

const { useRef, useEffect, useState } = React;

// Portfolio colors: #00f3ff (neon-blue) and #b026ff (neon-purple)
const CYAN   = [0, 243, 255];
const PURPLE = [176, 38, 255];

function rnd(a, b)     { return a + Math.random() * (b - a); }
function rndInt(a, b)  { return Math.floor(rnd(a, b)); }
function rgb(c, a)     { return `rgba(${c[0]},${c[1]},${c[2]},${a})`; }
function radialGlow(ctx, x, y, r, color, alpha) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgb(color, alpha));
    g.addColorStop(1, rgb(color, 0));
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
}

// ─── Scene 1: Neural Network Pulse ──────────────────────────────────────────

function initNeural(W, H) {
    const count = rndInt(25, 50);
    const nodes = Array.from({ length: count }, () => ({
        x: rnd(35, W - 35),
        y: rnd(35, H - 35),
        vx: rnd(-0.22, 0.22),
        vy: rnd(-0.22, 0.22),
        r: rnd(3, 5.5),
        phase: rnd(0, Math.PI * 2),
        phaseSpd: rnd(0.014, 0.032),
    }));

    const THRESH = W * 0.31;
    const edges = [];
    for (let i = 0; i < count; i++) {
        for (let j = i + 1; j < count; j++) {
            if (Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y) < THRESH) {
                edges.push({ a: i, b: j, pulses: [], nextPulse: rnd(400, 3000) });
            }
        }
    }
    return { nodes, edges };
}

function drawNeural(ctx, s, dt, mx, my, W, H) {
    const THRESH = W * 0.34;

    s.nodes.forEach(n => {
        n.phase += n.phaseSpd;
        const dx = mx - n.x, dy = my - n.y, d = Math.hypot(dx, dy);
        if (d < 130 && d > 0.1) { n.vx += (dx / d) * 0.014; n.vy += (dy / d) * 0.014; }
        n.vx *= 0.986; n.vy *= 0.986;
        n.x = Math.max(15, Math.min(W - 15, n.x + n.vx));
        n.y = Math.max(15, Math.min(H - 15, n.y + n.vy));
        if (n.x <= 15 || n.x >= W - 15) n.vx *= -1;
        if (n.y <= 15 || n.y >= H - 15) n.vy *= -1;
    });

    s.edges.forEach(e => {
        const a = s.nodes[e.a], b = s.nodes[e.b];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist > THRESH) return;

        const edgeAlpha = (1 - dist / THRESH) * 0.32;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = rgb(CYAN, edgeAlpha);
        ctx.lineWidth = 0.6;
        ctx.stroke();

        e.nextPulse -= dt;
        if (e.nextPulse <= 0) { e.pulses.push({ t: 0, dur: rnd(650, 1300) }); e.nextPulse = rnd(1600, 5500); }

        e.pulses = e.pulses.filter(p => p.t < 1);
        e.pulses.forEach(p => {
            p.t += dt / p.dur;
            const px = a.x + (b.x - a.x) * p.t;
            const py = a.y + (b.y - a.y) * p.t;
            radialGlow(ctx, px, py, 5, CYAN, Math.sin(p.t * Math.PI) * 0.9);
        });
    });

    s.nodes.forEach(n => {
        const pulse = 0.5 + 0.5 * Math.sin(n.phase);
        radialGlow(ctx, n.x, n.y, n.r + pulse * 10, PURPLE, 0.45 + pulse * 0.35);
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(215,195,255,${0.75 + pulse * 0.25})`;
        ctx.fill();
    });
}

// ─── Scene 2: Data Clustering ────────────────────────────────────────────────

function initClustering(W, H) {
    const k = rndInt(6, 8);
    return {
        k,
        centers: Array.from({ length: k }, (_, i) => ({
            x: rnd(80, W - 80), y: rnd(80, H - 80),
            color: i % 2 === 0 ? CYAN : PURPLE,
        })),
        particles: Array.from({ length: 72 }, () => ({
            x: rnd(0, W), y: rnd(0, H),
            vx: rnd(-1.1, 1.1), vy: rnd(-1.1, 1.1),
            r: rnd(2, 3.8),
            cluster: 0,
            noise: Math.random(),
        })),
        phase: 'forming',
        phaseT: 0,
        formDur: rnd(3800, 5800),
        holdDur: rnd(1800, 3200),
    };
}

function drawClustering(ctx, s, dt, mx, my, W, H) {
    s.phaseT += dt;
    let pull = 0;

    if (s.phase === 'forming') {
        pull = Math.min(s.phaseT / s.formDur, 1) * 0.026;
        if (s.phaseT >= s.formDur) { s.phase = 'holding'; s.phaseT = 0; }
    } else if (s.phase === 'holding') {
        pull = 0.026;
        if (s.phaseT >= s.holdDur) {
            s.phase = 'dissolving';
            s.phaseT = 0;
            s.particles.forEach(p => { p.vx += rnd(-2.8, 2.8); p.vy += rnd(-2.8, 2.8); });
        }
    } else {
        if (s.phaseT >= 1300) {
            s.k = rndInt(3, 5);
            s.centers = Array.from({ length: s.k }, (_, i) => ({
                x: rnd(80, W - 80), y: rnd(80, H - 80),
                color: i % 2 === 0 ? CYAN : PURPLE,
            }));
            s.particles.forEach(p => {
                p.x = rnd(0, W); p.y = rnd(0, H);
                p.vx = rnd(-1.1, 1.1); p.vy = rnd(-1.1, 1.1);
            });
            s.phase = 'forming'; s.phaseT = 0;
            s.formDur = rnd(3800, 5800); s.holdDur = rnd(1800, 3200);
        }
    }

    s.particles.forEach(p => {
        let nearD = Infinity, nearI = 0;
        s.centers.forEach((c, i) => { const d = Math.hypot(c.x - p.x, c.y - p.y); if (d < nearD) { nearD = d; nearI = i; } });
        p.cluster = nearI;
        const c = s.centers[nearI];
        p.vx += (c.x - p.x) * pull * (0.7 + p.noise * 0.6);
        p.vy += (c.y - p.y) * pull * (0.7 + p.noise * 0.6);

        const mdx = p.x - mx, mdy = p.y - my, md = Math.hypot(mdx, mdy);
        if (md < 65 && md > 0.1) { p.vx += (mdx / md) * 0.55 * (1 - md / 65); p.vy += (mdy / md) * 0.55 * (1 - md / 65); }

        p.vx += rnd(-0.035, 0.035); p.vy += rnd(-0.035, 0.035);
        p.vx *= 0.93; p.vy *= 0.93;
        p.x = Math.max(0, Math.min(W, p.x + p.vx));
        p.y = Math.max(0, Math.min(H, p.y + p.vy));
        if (p.x <= 0 || p.x >= W) p.vx *= -1;
        if (p.y <= 0 || p.y >= H) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = rgb(s.centers[p.cluster].color, 0.82);
        ctx.fill();
    });

    if (s.phase !== 'dissolving') {
        const prog = s.phase === 'holding' ? 1 : Math.min(s.phaseT / s.formDur, 1);
        s.centers.forEach(c => radialGlow(ctx, c.x, c.y, 40 * prog, c.color, 0.32 * prog));
    }
}

// ─── Scene 3: Signal to Insight ──────────────────────────────────────────────

function initSignal(W, H) {
    return {
        time: 0,
        breathPhase: rnd(0, Math.PI * 2),
        seeds: Array.from({ length: 6 }, () => rnd(0, 1000)),
        cycleSpd: rnd(0.00016, 0.00030),
    };
}

function drawSignal(ctx, s, dt, mx, my, W, H) {
    s.time += dt;
    s.breathPhase += dt * 0.00075;

    const blend = (Math.sin(s.time * s.cycleSpd) + 1) / 2;
    const amp   = 70 + Math.sin(s.breathPhase) * 20;
    const cy    = H / 2;
    const N     = 90;

    const noiseY = [], smoothY = [];
    for (let i = 0; i <= N; i++) {
        const t = i / N;
        const x = t * W;

        let ny = 0;
        for (let h = 0; h < 5; h++) {
            ny += Math.sin(t * 9 * (h + 1) + s.seeds[h] + s.time * 0.001 * (h + 1)) * amp / (h + 1);
        }
        ny += (Math.random() - 0.5) * 7;

        const sy = Math.sin(t * Math.PI * 2.4 + s.time * 0.00038) * amp * 0.52;

        const distMX = Math.abs(x - mx);
        const push   = distMX < 85 ? (1 - distMX / 85) * (my - cy) * 0.38 : 0;

        noiseY.push({ x, y: cy + ny });
        smoothY.push({ x, y: cy + sy + push });
    }

    if (blend < 0.97) {
        ctx.beginPath();
        noiseY.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
        ctx.strokeStyle = `rgba(165,165,205,${(1 - blend) * 0.42})`;
        ctx.lineWidth = 1;
        ctx.stroke();
    }

    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
        const y = noiseY[i].y * (1 - blend) + smoothY[i].y * blend;
        i === 0 ? ctx.moveTo(noiseY[i].x, y) : ctx.lineTo(noiseY[i].x, y);
    }
    const lg = ctx.createLinearGradient(0, 0, W, 0);
    lg.addColorStop(0,   rgb(PURPLE, 0.4 + blend * 0.55));
    lg.addColorStop(0.5, rgb(CYAN,   0.55 + blend * 0.4));
    lg.addColorStop(1,   rgb(PURPLE, 0.4 + blend * 0.55));
    ctx.strokeStyle = lg;
    ctx.lineWidth = 1.5 + blend * 1.5;
    ctx.stroke();

    if (blend > 0.22) {
        ctx.beginPath();
        smoothY.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
        ctx.strokeStyle = rgb(CYAN, blend * 0.17);
        ctx.lineWidth = 8;
        ctx.stroke();
    }

    const dotAlpha = Math.max(0, blend - 0.52) * 2.1;
    if (dotAlpha > 0) {
        for (let i = 6; i <= N - 6; i += 9) {
            ctx.beginPath();
            ctx.arc(smoothY[i].x, smoothY[i].y, 2.5, 0, Math.PI * 2);
            ctx.fillStyle = rgb(CYAN, dotAlpha);
            ctx.fill();
        }
    }

    ctx.beginPath();
    ctx.moveTo(0, cy); ctx.lineTo(W, cy);
    ctx.strokeStyle = 'rgba(85,85,130,0.25)';
    ctx.lineWidth = 0.5;
    ctx.stroke();
}

// ─── Scene 4: Data Flow ──────────────────────────────────────────────────────

function initDataFlow(W, H) {
    const count = rndInt(9, 14);
    return {
        streams: Array.from({ length: count }, (_, i) => ({
            x: (i / count) * W + rnd(-W / count * 0.28, W / count * 0.28),
            particles: Array.from({ length: rndInt(6, 11) }, () => ({
                y: rnd(-H, H),
                spd: rnd(0.038, 0.115),
                r: rnd(1.4, 3.4),
                isAnomaly: Math.random() < 0.11,
                alpha: rnd(0.28, 0.75),
                wob: rnd(0, Math.PI * 2),
                wobSpd: rnd(0.0008, 0.0022),
                trail: rnd(5, 14),
            })),
        })),
    };
}

function drawDataFlow(ctx, s, dt, mx, my, W, H) {
    s.streams.forEach(stream => {
        stream.particles.forEach(p => {
            p.wob += p.wobSpd * dt;
            const rawX = stream.x + Math.sin(p.wob) * 2.4;

            const dx = rawX - mx, dy = p.y - my, md = Math.hypot(dx, dy);
            const deflect = md < 58 && md > 0.1 ? (dx / md) * (1 - md / 58) * 24 : 0;
            const px = rawX + deflect;

            const trailTop = p.y - p.trail * p.spd * 8;
            const tg = ctx.createLinearGradient(px, trailTop, px, p.y);
            const col = p.isAnomaly ? PURPLE : CYAN;
            tg.addColorStop(0, rgb(col, 0));
            tg.addColorStop(1, rgb(col, p.isAnomaly ? p.alpha : p.alpha * 0.5));
            ctx.beginPath();
            ctx.moveTo(px, trailTop);
            ctx.lineTo(px, p.y);
            ctx.strokeStyle = tg;
            ctx.lineWidth = p.isAnomaly ? 1.5 : 0.8;
            ctx.stroke();

            if (p.isAnomaly) radialGlow(ctx, px, p.y, p.r * 5, PURPLE, p.alpha * 0.45);

            ctx.beginPath();
            ctx.arc(px, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = p.isAnomaly ? `rgba(205,155,255,${p.alpha})` : rgb(CYAN, p.alpha);
            ctx.fill();

            p.y += p.spd * dt;
            if (p.y > H + 18) {
                p.y = rnd(-45, -8);
                p.isAnomaly = Math.random() < 0.11;
                p.alpha = rnd(0.28, 0.75);
                p.spd = rnd(0.038, 0.115);
            }
        });
    });
}

// ─── Scene 5: Vector Field ───────────────────────────────────────────────────

function initVector() { return { time: 0 }; }

function drawVector(ctx, s, dt, mx, my, W, H) {
    s.time += dt;
    for (let y = 18; y < H; y += 23) {
        for (let x = 18; x < W; x += 23) {
            const dx = x - mx, dy = y - my, d = Math.hypot(dx, dy);
            const influence = Math.exp(-d * d / 18000);
            const base = Math.sin(y * 0.012 + s.time * 0.00035) * 0.7;
            const vx = Math.cos(base) - dy / Math.max(d, 1) * influence * 3;
            const vy = Math.sin(base) + dx / Math.max(d, 1) * influence * 3;
            const angle = Math.atan2(vy, vx);
            const length = 9 + influence * 8;
            const ex = x + Math.cos(angle) * length, ey = y + Math.sin(angle) * length;
            ctx.beginPath();
            ctx.moveTo(x, y); ctx.lineTo(ex, ey);
            ctx.moveTo(ex - Math.cos(angle - 0.55) * 4, ey - Math.sin(angle - 0.55) * 4);
            ctx.lineTo(ex, ey);
            ctx.lineTo(ex - Math.cos(angle + 0.55) * 4, ey - Math.sin(angle + 0.55) * 4);
            ctx.strokeStyle = rgb(influence > 0.4 ? PURPLE : CYAN, 0.25 + influence * 0.6);
            ctx.lineWidth = 1;
            ctx.stroke();
        }
    }
}

// ─── Scene 6: Data Surface ───────────────────────────────────────────────────

function initSurface(W, H) { return { time: 0, mx: W / 2, my: H / 2, waves: [], cooldown: 0 }; }

function drawSurface(ctx, s, dt, mx, my, W, H) {
    s.time += dt;
    s.cooldown -= dt;
    if (Math.hypot(mx - s.mx, my - s.my) > 3 && s.cooldown <= 0) {
        s.waves.push({ x: mx, y: my, age: 0 });
        s.cooldown = 100;
    }
    s.mx = mx; s.my = my;
    s.waves.forEach(w => { w.age += dt; });
    s.waves = s.waves.filter(w => w.age < 2200);
    const rows = 18, cols = 23, points = [];
    for (let row = 0; row <= rows; row++) {
        const line = [];
        for (let col = 0; col <= cols; col++) {
            const depth = row / rows;
            const x = W / 2 + (col / cols - 0.5) * W * (0.48 + depth * 0.46);
            const y = H * 0.22 + depth * H * 0.6;
            const d = Math.hypot(x - mx, y - my);
            let z = Math.sin(col * 0.4 + row * 0.35 + s.time * 0.001) * 5;
            z += 40 * Math.exp(-d * d / 6500);
            s.waves.forEach(w => {
                const distance = Math.hypot(x - w.x, y - w.y);
                const front = distance - w.age * 0.16;
                z += Math.sin(front * 0.08) * Math.exp(-front * front / 1800) * 13 * (1 - w.age / 2200);
            });
            line.push({ x, y: y + z, d });
        }
        points.push(line);
    }
    ctx.lineWidth = 0.7;
    points.forEach((line, row) => line.forEach((p, col) => {
        ctx.beginPath();
        if (col) { ctx.moveTo(line[col - 1].x, line[col - 1].y); ctx.lineTo(p.x, p.y); }
        if (row) { ctx.moveTo(points[row - 1][col].x, points[row - 1][col].y); ctx.lineTo(p.x, p.y); }
        ctx.strokeStyle = rgb(p.d < 85 ? PURPLE : CYAN, 0.26);
        ctx.stroke();
        ctx.beginPath(); ctx.arc(p.x, p.y, p.d < 85 ? 2 : 1.2, 0, Math.PI * 2);
        ctx.fillStyle = rgb(p.d < 85 ? PURPLE : CYAN, 0.8); ctx.fill();
    }));
}

// ─── Scene 7: Classification Boundary ────────────────────────────────────────

function initClassification(W, H) {
    return { time: 0, points: Array.from({ length: 110 }, () => ({ x: rnd(20, W - 20), y: rnd(25, H - 25), phase: rnd(0, Math.PI * 2) })) };
}

function drawClassification(ctx, s, dt, mx, my, W, H) {
    s.time += dt;
    const boundary = x => H / 2 + Math.sin(x * 0.013 + s.time * 0.0004) * 38
        + (my - H / 2) * Math.exp(-Math.pow((x - mx) / 95, 2)) * 0.85;
    [CYAN, PURPLE].forEach((color, side) => {
        ctx.beginPath(); ctx.moveTo(0, side ? H : 0);
        for (let x = 0; x <= W; x += 5) ctx.lineTo(x, boundary(x));
        ctx.lineTo(W, side ? H : 0); ctx.closePath();
        ctx.fillStyle = rgb(color, 0.045); ctx.fill();
    });
    ctx.beginPath();
    for (let x = 0; x <= W; x += 5) x ? ctx.lineTo(x, boundary(x)) : ctx.moveTo(x, boundary(x));
    ctx.strokeStyle = rgb(CYAN, 0.85); ctx.lineWidth = 1.8; ctx.stroke();
    s.points.forEach(p => {
        const y = p.y + Math.sin(s.time * 0.001 + p.phase) * 5;
        const margin = y - boundary(p.x), color = margin < 0 ? CYAN : PURPLE;
        if (Math.abs(margin) < 16) radialGlow(ctx, p.x, y, 10, color, 0.35);
        ctx.beginPath(); ctx.arc(p.x, y, 2.8, 0, Math.PI * 2);
        ctx.fillStyle = rgb(color, 0.85); ctx.fill();
    });
}

// ─── Scene 8: Particle Orbits ────────────────────────────────────────────────

function initOrbits(W, H) {
    return { particles: Array.from({ length: 48 }, (_, i) => {
        const angle = rnd(0, Math.PI * 2), radius = rnd(45, 190);
        return { x: W / 2 + Math.cos(angle) * radius, y: H / 2 + Math.sin(angle) * radius,
            vx: -Math.sin(angle) * 65, vy: Math.cos(angle) * 65, trail: [], color: i % 3 ? CYAN : PURPLE };
    }) };
}

function drawOrbits(ctx, s, dt, mx, my, W, H) {
    const step = dt / 1000;
    radialGlow(ctx, mx, my, 30, PURPLE, 0.22);
    s.particles.forEach(p => {
        const dx = mx - p.x, dy = my - p.y, d = Math.max(Math.hypot(dx, dy), 20);
        const force = Math.min(240, 14000 / d);
        p.vx += (dx / d * force - dy / d * 15) * step;
        p.vy += (dy / d * force + dx / d * 15) * step;
        const damping = Math.exp(-0.13 * step);
        p.vx *= damping; p.vy *= damping;
        p.x += p.vx * step; p.y += p.vy * step;
        if (p.x < 5 || p.x > W - 5) { p.x = Math.max(5, Math.min(W - 5, p.x)); p.vx *= -0.8; }
        if (p.y < 5 || p.y > H - 5) { p.y = Math.max(5, Math.min(H - 5, p.y)); p.vy *= -0.8; }
        p.trail.forEach(t => { t.age += dt; });
        p.trail = p.trail.filter(t => t.age < 550);
        p.trail.push({ x: p.x, y: p.y, age: 0 });
        ctx.lineWidth = 1;
        for (let i = 1; i < p.trail.length; i++) {
            const a = p.trail[i - 1], b = p.trail[i];
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = rgb(p.color, (1 - a.age / 550) * 0.45); ctx.stroke();
        }
        radialGlow(ctx, p.x, p.y, 6, p.color, 0.45);
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
        ctx.fillStyle = rgb(p.color, 0.95); ctx.fill();
    });
}

// ─── Scene 9: Inertia Game ───────────────────────────────────────────────────

function spawnGameTarget(W, H, arrow, obstacles = []) {
    // Choose the most distant candidate so a new target is never an instant hit.
    let best = { x: W / 2, y: H / 2 }, distance = -1;
    for (let i = 0; i < 12; i++) {
        const candidate = { x: rnd(35, W - 35), y: rnd(65, H - 35) };
        if (obstacles.some(o => Math.hypot(candidate.x - o.x, candidate.y - o.y) < o.r + 28)) continue;
        const d = Math.hypot(candidate.x - arrow.x, candidate.y - arrow.y);
        if (d > distance) { best = candidate; distance = d; }
    }
    return { ...best, vx: rnd(0, 1) < 0.5 ? -1 : 1, vy: rnd(-0.7, 0.7) };
}

function gameBurst(s, x, y, color, count = 30) {
    for (let j = 0; j < count; j++) {
        const angle = rnd(0, Math.PI * 2), speed = rnd(45, 210);
        s.sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
            age: 0, life: rnd(450, 850), color });
    }
}

// This overlay lives on document.body, outside the hero's transformed container.
function launchGameFireworks() {
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    let raf, last, elapsed = 0, nextBurst = 0;
    const particles = [];
    function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
    resize();
    window.addEventListener('resize', resize);
    function stop() {
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', resize);
        canvas.remove();
    }
    function tick(ts) {
        const dt = last === undefined ? 0 : Math.min(ts - last, 50);
        last = ts; elapsed += dt;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (elapsed < 3600 && elapsed >= nextBurst) {
            nextBurst += 260;
            const x = rnd(0.1, 0.9) * canvas.width, y = rnd(0.1, 0.7) * canvas.height;
            const color = [CYAN, PURPLE, [255, 211, 110]][rndInt(0, 3)];
            for (let i = 0; i < 65; i++) {
                const angle = rnd(0, Math.PI * 2), speed = rnd(60, 260);
                particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, age: 0, life: rnd(900, 1600), color });
            }
        }
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i]; p.age += dt;
            if (p.age >= p.life) { particles.splice(i, 1); continue; }
            const x = p.x, y = p.y;
            p.vy += 65 * dt / 1000; p.x += p.vx * dt / 1000; p.y += p.vy * dt / 1000;
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(p.x, p.y);
            ctx.strokeStyle = rgb(p.color, 1 - p.age / p.life); ctx.lineWidth = 2; ctx.stroke();
        }
        if (elapsed > 5400) stop();
        else raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return stop;
}

function drawGameTrophy(ctx, W, H, time) {
    const gold = [255, 211, 110], y = H / 2 + Math.sin(time * 0.002) * 4;
    radialGlow(ctx, W / 2, y, 95, gold, 0.14);
    ctx.save(); ctx.translate(W / 2, y);
    ctx.strokeStyle = rgb(gold, 0.95); ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-23, -28); ctx.lineTo(23, -28);
    ctx.quadraticCurveTo(23, 10, 0, 12); ctx.quadraticCurveTo(-23, 10, -23, -28);
    ctx.moveTo(-23, -21); ctx.bezierCurveTo(-49, -26, -39, 5, -16, 3);
    ctx.moveTo(23, -21); ctx.bezierCurveTo(49, -26, 39, 5, 16, 3);
    ctx.moveTo(0, 12); ctx.lineTo(0, 32); ctx.moveTo(-17, 33); ctx.lineTo(17, 33); ctx.stroke();
    for (let i = 0; i < 8; i++) {
        const angle = i * Math.PI / 4 + time * 0.00015;
        radialGlow(ctx, Math.cos(angle) * 65, Math.sin(angle) * 65, 3, gold, 0.5 + Math.sin(time * 0.004 + i) * 0.3);
    }
    ctx.restore();
}

function initInertiaGame(W, H, score) {
    const arrow = { x: W / 2, y: H / 2, vx: 0, vy: 0, angle: -Math.PI / 2 };
    return { arrow, score, target: spawnGameTarget(W, H, arrow), sparks: [], trail: [], respawn: 0,
        dead: 0, shield: 900, tier: -1, obstacles: [], time: 0 };
}

function drawInertiaGame(ctx, s, dt, mx, my, W, H) {
    s.time += dt;
    // Progress is visual only; the shared score also preserves the completed state.
    for (let i = 0; i < 10; i++) {
        ctx.beginPath(); ctx.arc(W / 2 + (i - 4.5) * 13, 25, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = rgb(s.score.won ? [255, 211, 110] : CYAN, i < s.score.points ? 0.9 : 0.15); ctx.fill();
    }
    if (s.score.won) { drawGameTrophy(ctx, W, H, s.time); return; }
    const a = s.arrow;
    const tier = Math.floor(s.score.points / 3);
    if (tier !== s.tier) {
        s.tier = tier;
        s.obstacles = tier >= 2 ? Array.from({ length: tier === 3 ? 3 : 2 }, (_, i) => ({
            x: W * (i === 0 ? 0.25 : i === 1 ? 0.75 : 0.5),
            y: H * (i === 2 ? 0.78 : 0.4), r: tier === 3 ? 15 : 12, phase: i * Math.PI,
        })) : [];
        s.shield = Math.max(s.shield, 800);
        if (s.target && s.obstacles.some(o => Math.hypot(o.x - s.target.x, o.y - s.target.y) < o.r + 28))
            s.target = spawnGameTarget(W, H, a, s.obstacles);
    }
    s.obstacles.forEach((o, i) => {
        if (tier === 3) o.y = H * (i === 2 ? 0.78 : 0.4) + Math.sin(s.time * 0.0014 + o.phase) * 48;
        ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(Math.PI / 4);
        ctx.strokeStyle = 'rgba(255,110,150,0.8)'; ctx.lineWidth = 1;
        ctx.strokeRect(-o.r * 0.7, -o.r * 0.7, o.r * 1.4, o.r * 1.4); ctx.restore();
    });
    if (s.dead > 0) {
        s.dead = Math.max(0, s.dead - dt);
        if (!s.dead) {
            Object.assign(a, { x: W / 2, y: H / 2, vx: 0, vy: 0, angle: -Math.PI / 2 });
            s.shield = 1200; s.trail = [];
        }
    }
    s.shield = Math.max(0, s.shield - dt);
    function destroyArrow() {
        gameBurst(s, a.x, a.y, [255, 110, 150]);
        s.score.points = Math.max(0, s.score.points - 1);
        s.dead = 750; s.trail = [];
    }
    // Small physics steps keep steering and collision consistent across frame rates.
    const steps = Math.max(1, Math.ceil(dt / 8));
    const step = dt / steps / 1000;
    for (let i = 0; i < steps; i++) {
        if (s.dead || s.score.won) break;
        if (s.target && tier >= 1) {
            const speed = [0, 34, 52, 85][tier];
            s.target.x += s.target.vx * speed * step; s.target.y += s.target.vy * speed * step;
            if (s.target.x < 30 || s.target.x > W - 30) { s.target.vx *= -1; s.target.x = Math.max(30, Math.min(W - 30, s.target.x)); }
            if (s.target.y < 55 || s.target.y > H - 30) { s.target.vy *= -1; s.target.y = Math.max(55, Math.min(H - 30, s.target.y)); }
            s.obstacles.forEach(o => {
                const dx = s.target.x - o.x, dy = s.target.y - o.y, d = Math.hypot(dx, dy);
                if (d < o.r + 20) {
                    s.target.x = o.x + (dx / (d || 1) || 1) * (o.r + 21);
                    s.target.y = o.y + dy / (d || 1) * (o.r + 21);
                    s.target.vx *= -1; s.target.vy *= -1;
                }
            });
        }
        const oldTipX = a.x + Math.cos(a.angle) * 14;
        const oldTipY = a.y + Math.sin(a.angle) * 14;
        let ax = (mx - a.x) * 2.8, ay = (my - a.y) * 2.8;
        const acceleration = Math.hypot(ax, ay);
        if (acceleration > 520) { ax *= 520 / acceleration; ay *= 520 / acceleration; }
        a.vx = (a.vx + ax * step) * Math.exp(-0.65 * step);
        a.vy = (a.vy + ay * step) * Math.exp(-0.65 * step);
        a.x += a.vx * step; a.y += a.vy * step;
        if (a.x < 14 || a.x > W - 14 || a.y < 14 || a.y > H - 14) { destroyArrow(); break; }
        if (!s.shield && s.obstacles.some(o => Math.hypot(a.x - o.x, a.y - o.y) < o.r + 10)) { destroyArrow(); break; }
        if (Math.hypot(a.vx, a.vy) > 4) {
            const desired = Math.atan2(a.vy, a.vx);
            const turn = Math.atan2(Math.sin(desired - a.angle), Math.cos(desired - a.angle));
            a.angle += turn * (1 - Math.exp(-10 * step));
        }
        if (s.target) {
            const tipX = a.x + Math.cos(a.angle) * 14, tipY = a.y + Math.sin(a.angle) * 14;
            const dx = tipX - oldTipX, dy = tipY - oldTipY;
            const t = Math.max(0, Math.min(1, ((s.target.x - oldTipX) * dx + (s.target.y - oldTipY) * dy) / (dx * dx + dy * dy || 1)));
            if (Math.hypot(s.target.x - oldTipX - dx * t, s.target.y - oldTipY - dy * t) < 13
                || Math.hypot(s.target.x - a.x, s.target.y - a.y) < 15) {
                s.score.points++;
                gameBurst(s, s.target.x, s.target.y, CYAN);
                s.target = null;
                s.respawn = 450;
                if (s.score.points >= 10) {
                    s.score.won = true;
                    s.score.stopFireworks = launchGameFireworks();
                }
            }
        }
    }
    if (!s.target && !s.score.won) {
        s.respawn -= dt;
        if (s.respawn <= 0) s.target = spawnGameTarget(W, H, a, s.obstacles);
    }

    s.trail.forEach(p => { p.age += dt; });
    s.trail = s.trail.filter(p => p.age < 400);
    if (!s.dead) s.trail.push({ x: a.x, y: a.y, age: 0 });
    ctx.lineWidth = 1.5;
    for (let i = 1; i < s.trail.length; i++) {
        const p = s.trail[i - 1], q = s.trail[i];
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
        ctx.strokeStyle = rgb(CYAN, (1 - p.age / 400) * 0.35); ctx.stroke();
    }
    if (s.target) {
        const pulse = 0.5 + Math.sin(s.time * 0.005) * 0.5;
        radialGlow(ctx, s.target.x, s.target.y, 15 + pulse * 5, CYAN, 0.35);
        radialGlow(ctx, s.target.x, s.target.y, 7, CYAN, 0.9);
        ctx.beginPath(); ctx.arc(s.target.x, s.target.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(230,255,255,0.95)'; ctx.fill();
    }
    s.sparks.forEach(p => {
        p.age += dt;
        p.x += p.vx * dt / 1000; p.y += p.vy * dt / 1000;
        const alpha = Math.max(0, 1 - p.age / p.life);
        ctx.beginPath(); ctx.arc(p.x, p.y, 2 * alpha, 0, Math.PI * 2);
        ctx.fillStyle = rgb(p.color, alpha); ctx.fill();
    });
    s.sparks = s.sparks.filter(p => p.age < p.life);

    if (s.dead || s.score.won) return;
    ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(a.angle);
    ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(12, 0);
    ctx.moveTo(5, -5); ctx.lineTo(12, 0); ctx.lineTo(5, 5);
    ctx.strokeStyle = rgb(CYAN, s.shield > 0 ? 0.45 + Math.sin(s.time * 0.02) * 0.25 : 0.9);
    ctx.lineWidth = 1.3; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.restore();
}

// ─── Transition engine + component ───────────────────────────────────────────

const SCENE_INITS = [initNeural, initClustering, initSignal, initDataFlow, initVector, initSurface, initClassification, initOrbits, initInertiaGame];
const SCENE_DRAWS = [drawNeural, drawClustering, drawSignal, drawDataFlow, drawVector, drawSurface, drawClassification, drawOrbits, drawInertiaGame];

function OrganicDataViz({ width = 500, height = 460 }) {
    const canvasRef = useRef(null);
    const mouseRef  = useRef({ x: width / 2, y: height / 2 });
    const scoreRef = useRef({ points: 0, won: false, stopFireworks: null });
    const controlsRef = useRef({ paused: false, target: null, index: 0 });
    const [paused, setPaused] = useState(false);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx    = canvas.getContext('2d');
        const mouse  = mouseRef.current;
        const controls = controlsRef.current;
        controls.index = 0;
        controls.target = null;

        let idx      = 0;
        let scene    = SCENE_INITS[0](width, height, scoreRef.current);
        let opacity  = 0;
        let fadeDir  = 1;   // 1 = fading in, 0 = held, -1 = fading out
        let elapsed  = 0;
        let sceneDur = rnd(6000, 14000);
        let raf, last;

        function tick(ts) {
            if (last === undefined) last = ts;
            const dt = Math.min(ts - last, 50);
            last = ts;

            ctx.clearRect(0, 0, width, height);
            ctx.fillStyle = '#0d0d1a';
            ctx.fillRect(0, 0, width, height);

            if (controls.target !== null) fadeDir = -1;
            else if (controls.paused && fadeDir === -1) fadeDir = 1;

            if (fadeDir === 1) {
                opacity = Math.min(1, opacity + dt / 850);
                if (opacity >= 1) { fadeDir = 0; elapsed = 0; }
            } else if (fadeDir === 0) {
                if (!controls.paused) elapsed += dt;
                if (elapsed >= sceneDur) fadeDir = -1;
            } else {
                opacity = Math.max(0, opacity - dt / 850);
                if (opacity <= 0) {
                    idx      = controls.target !== null ? controls.target : (idx + 1) % SCENE_INITS.length;
                    controls.index = idx;
                    controls.target = null;
                    scene    = SCENE_INITS[idx](width, height, scoreRef.current);
                    fadeDir  = 1;
                    sceneDur = rnd(6000, 14000);
                }
            }

            ctx.globalAlpha = opacity;
            SCENE_DRAWS[idx](ctx, scene, dt, mouse.x, mouse.y, width, height);
            ctx.globalAlpha = 1;

            raf = requestAnimationFrame(tick);
        }

        raf = requestAnimationFrame(tick);
        return () => {
            cancelAnimationFrame(raf);
            if (scoreRef.current.stopFireworks) scoreRef.current.stopFireworks();
        };
    }, [width, height]);

    function handleMouseMove(e) {
        const rect = canvasRef.current.getBoundingClientRect();
        mouseRef.current.x = (e.clientX - rect.left) * width / rect.width;
        mouseRef.current.y = (e.clientY - rect.top) * height / rect.height;
    }

    function handleMouseLeave() {
        mouseRef.current.x = width / 2;
        mouseRef.current.y = height / 2;
    }

    function togglePause() {
        controlsRef.current.paused = !controlsRef.current.paused;
        setPaused(controlsRef.current.paused);
    }

    function navigate(direction) {
        const controls = controlsRef.current;
        const from = controls.target !== null ? controls.target : controls.index;
        controls.target = (from + direction + SCENE_INITS.length) % SCENE_INITS.length;
    }

    return React.createElement('div', { style: { width, maxWidth: '100%' } },
        React.createElement('div', { className: 'viz-controls-zone' },
        React.createElement('div', {
            role: 'group', 'aria-label': 'Visualization controls',
            className: 'viz-controls',
        },
        React.createElement('button', { type: 'button', onClick: () => navigate(-1), 'aria-label': 'Previous effect' }, '<'),
        React.createElement('button', {
            type: 'button', onClick: togglePause,
            'aria-label': paused ? 'Resume automatic transitions' : 'Pause automatic transitions',
        }, React.createElement('svg', { width: 12, height: 12, viewBox: '0 0 12 12', fill: 'currentColor', 'aria-hidden': true },
            React.createElement('path', { d: paused ? 'M3 1 L11 6 L3 11 Z' : 'M2 1 H5 V11 H2 Z M7 1 H10 V11 H7 Z' }))),
        React.createElement('button', { type: 'button', onClick: () => navigate(1), 'aria-label': 'Next effect' }, '>'))),
        React.createElement('canvas', {
        ref: canvasRef,
        width,
        height,
        onMouseMove: handleMouseMove,
        onMouseLeave: handleMouseLeave,
        'aria-label': 'Interactive data visualization',
        style: { display: 'block', width: '100%', height: 'auto', borderRadius: '12px', cursor: 'crosshair' },
    }));
}

const _mount = document.getElementById('hero-viz');
if (_mount) {
    ReactDOM.createRoot(_mount).render(
        React.createElement(OrganicDataViz, { width: 500, height: 460 })
    );
}
