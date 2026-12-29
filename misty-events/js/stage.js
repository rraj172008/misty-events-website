/* The 3D balloon stage. createStage(host) draws a setup and lets you change it. */
(function () {
  const T = window.THREE;
  const MAX = 270;

  function rng(seed) {
    return function () {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const v = (x, y, z) => new T.Vector3(x, y, z || 0);

  // Each shape has a line the balloons gather around, and a board behind it.
  function spine(shape) {
    if (shape === "ring") {
      return { at: (u) => { const a = -2.2 - u * Math.PI * 2; return v(Math.cos(a) * 1.42, 1.78 + Math.sin(a) * 1.42); }, fat: (u) => 0.82 + 0.3 * Math.cos(u * Math.PI * 2) };
    }
    if (shape === "columns") {
      return { at: (u) => { const left = u < 0.5; const k = left ? u * 2 : (u - 0.5) * 2; return v(left ? -1.62 : 1.62, 0.12 + k * 2.35); }, fat: () => 1 };
    }
    const pts = shape === "half"
      ? [v(-1.55, 0.1), v(-1.85, 1.0), v(-1.6, 2.1), v(-0.75, 2.85), v(0.45, 3.0), v(1.45, 2.65), v(1.95, 2.0)]
      : [v(-1.85, 0.1), v(-1.85, 1.0), v(-1.6, 2.05), v(-0.95, 2.8), v(0, 3.05), v(0.95, 2.8), v(1.6, 2.05), v(1.85, 1.0), v(1.85, 0.1)];
    const curve = new T.CatmullRomCurve3(pts);
    return {
      at: (u) => curve.getPointAt(Math.min(1, Math.max(0, u))),
      fat: shape === "half" ? (u) => 1.3 - 0.75 * u : (u) => 0.88 + 0.2 * Math.cos(u * 9.5 + 0.6)
    };
  }

  // Place balloons near the line, then push overlapping ones apart until they pack.
  const cache = {};
  function layout(shape, count) {
    const key = shape + count;
    if (cache[key]) return cache[key];
    const r = rng(shape.length * 97 + 11), s = spine(shape), out = [];
    const grow = shape === "half" ? 0.94 : shape === "columns" ? 0.98 : 1;
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) / count, base = s.at(u), k = r(), f = s.fat(u) * grow;
      const size = (k < 0.13 ? 0.25 + r() * 0.06 : k < 0.56 ? 0.15 + r() * 0.045 : 0.075 + r() * 0.04) * (0.75 + 0.25 * f);
      const a = r() * 6.283, d = (0.08 + r() * 0.24) * f * (size < 0.12 ? 1.45 : 1);
      out.push({ u, r: size, base, p: v(base.x + Math.cos(a) * d, base.y + Math.sin(a) * d, (r() - 0.35) * 0.4), j: v(r() - 0.5, r() - 0.5, r() - 0.2) });
    }
    if (shape === "columns") {
      [Math.floor(count / 2) - 1, count - 1].forEach((i) => { const b = out[i]; b.r = 0.42; b.top = true; b.p.set(b.base.x, 2.95, 0); });
    }
    const d = new T.Vector3();
    for (let n = 0; n < 70; n++) {
      for (let i = 0; i < count; i++) {
        const a = out[i];
        for (let j = i + 1; j < count; j++) {
          const b = out[j], min = (a.r + b.r) * 0.86;
          d.subVectors(a.p, b.p);
          const q = d.lengthSq();
          if (q < min * min && q > 1e-9) {
            const l = Math.sqrt(q), push = (min - l) / l, wa = b.r / (a.r + b.r);
            if (!a.top) a.p.addScaledVector(d, push * wa * 0.6);
            if (!b.top) b.p.addScaledVector(d, -push * (1 - wa) * 0.6);
          }
        }
      }
      for (const b of out) {
        if (b.top) continue;
        b.p.x += (b.base.x - b.p.x) * 0.035; b.p.y += (b.base.y - b.p.y) * 0.035; b.p.z += (0.05 - b.p.z) * 0.05;
        b.p.y = Math.max(b.r * 0.98, b.p.y); b.p.z = Math.max(-0.4 + b.r, b.p.z);
      }
    }
    const up = v(0, 1, 0);
    for (const b of out) {
      const dir = b.top ? up.clone() : new T.Vector3().subVectors(b.p, b.base).setZ(b.p.z + 0.18).normalize().addScaledVector(b.j, 0.7).normalize();
      b.q = new T.Quaternion().setFromUnitVectors(up, dir);
    }
    return (cache[key] = out);
  }

  function balloonGeometry(seg) {
    const p = [];
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * 2.98, y = Math.cos(a);
      p.push(new T.Vector2(Math.max(0.0001, Math.sin(a) * (y < 0 ? 1 - 0.13 * y * y : 1)), y < 0 ? y * 1.17 : y));
    }
    p.push(new T.Vector2(0.05, -1.2), new T.Vector2(0.11, -1.29), new T.Vector2(0.001, -1.27));
    p.reverse();
    return new T.LatheGeometry(p, Math.round(seg * 1.5));
  }

  function boardGeometry(shape) {
    const s = new T.Shape();
    if (shape === "ring" || shape === "half") s.absarc(0, 0, shape === "ring" ? 1.32 : 1.3, 0, Math.PI * 2);
    else {
      const w = shape === "columns" ? 1.02 : 1.12, h = 1.5;
      s.moveTo(-w, -1.62); s.lineTo(w, -1.62); s.lineTo(w, h - w); s.absarc(0, h - w, w, 0, Math.PI, false); s.lineTo(-w, -1.62);
    }
    return new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 48 });
  }

  window.createStage = function (host, opts) {
    opts = opts || {};
    const small = Math.min(innerWidth, innerHeight) < 620;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || opts.still;
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!opts.still });
    renderer.toneMapping = T.NeutralToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.setPixelRatio(opts.ratio || Math.min(devicePixelRatio || 1, small ? 1.75 : 2));
    host.appendChild(renderer.domElement);

    const scene = new T.Scene(), camera = new T.PerspectiveCamera(28, 1, 0.1, 60), world = new T.Group();
    scene.add(world);
    const pm = new T.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new T.RoomEnvironment(), 0.03).texture;
    scene.environmentIntensity = 0.62;

    const sun = new T.DirectionalLight(0xfff3e2, 2.1);
    sun.position.set(-3.2, 6.2, 6.5); sun.target.position.set(0, 1.4, 0);
    sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -3, near: 1, far: 18 });
    sun.shadow.radius = 5; sun.shadow.normalBias = 0.02;
    scene.add(sun, sun.target, new T.HemisphereLight(0xffffff, 0xd9c8d0, 0.5));

    const plane = (o) => { const m = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: o })); m.receiveShadow = true; return m; };
    const floor = plane(0.24); floor.rotation.x = -Math.PI / 2; floor.position.z = 19.05;
    const wall = plane(0.13); wall.position.set(0, 20, -0.95); // starts at floor level
    world.add(floor, wall);

    // Board with the visitor's words on it
    const boardMat = new T.MeshStandardMaterial({ color: "#fffaf3", roughness: 0.75 });
    const board = new T.Mesh(boardGeometry("arch"), boardMat);
    board.castShadow = board.receiveShadow = true; world.add(board);
    const cv = document.createElement("canvas"); cv.width = cv.height = 1024;
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
    const sign = new T.Mesh(new T.PlaneGeometry(2.1, 2.1), new T.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
    world.add(sign);

    // Two plinths and a small cake, for scale
    const white = new T.MeshStandardMaterial({ color: "#fffaf3", roughness: 0.55 });
    const icing = new T.MeshStandardMaterial({ color: "#f0567a", roughness: 0.5 });
    const solid = (r, h, x, y, z, m) => { const c = new T.Mesh(new T.CylinderGeometry(r, r, h, 56), m); c.position.set(x, y + h / 2, z); c.castShadow = c.receiveShadow = true; return c; };
    const props = new T.Group();
    props.add(solid(0.3, 0.72, 0, 0, 0, white), solid(0.24, 0.44, 0.56, 0, 0.2, white),
      solid(0.19, 0.15, 0, 0.72, 0, icing), solid(0.13, 0.13, 0, 0.87, 0, white), solid(0.075, 0.1, 0, 1.0, 0, icing), solid(0.009, 0.1, 0, 1.1, 0, white));
    world.add(props);

    // Balloons: matte and chrome are two instanced meshes
    const geo = balloonGeometry(small ? 18 : 26);
    const meshes = [
      new T.InstancedMesh(geo, new T.MeshStandardMaterial({ roughness: 0.27, metalness: 0 }), MAX),
      new T.InstancedMesh(geo, new T.MeshStandardMaterial({ roughness: 0.16, metalness: 1, envMap: scene.environment, envMapIntensity: 1.7 }), MAX)
    ];
    const slots = [0, 0], map = [[], []];
    const colourRand = rng(5), B = [];
    for (let i = 0; i < MAX; i++) {
      const k = i % 6 === 3 ? 1 : 0;
      map[k].push(i);
      B.push({ k, slot: slots[k]++, pick: Math.floor(colourRand() * 4), p: v(0, 0), q: new T.Quaternion(), s: 0, c: new T.Color("#fff"),
        p0: v(0, 0), q0: new T.Quaternion(), s0: 0, c0: new T.Color(), p1: v(0, 0), q1: new T.Quaternion(), s1: 0, c1: new T.Color(), delay: 0, pop: 0 });
    }
    meshes.forEach((m, k) => { m.count = slots[k]; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; world.add(m); });

    // Burst pieces
    const BITS = 90, bits = [];
    const bitMesh = new T.InstancedMesh(new T.PlaneGeometry(0.06, 0.04), new T.MeshBasicMaterial({ side: T.DoubleSide }), BITS);
    bitMesh.frustumCulled = false; world.add(bitMesh);
    for (let i = 0; i < BITS; i++) { bits.push({ life: 0, p: v(0, 0), d: v(0, 0), a: 0 }); bitMesh.setColorAt(i, new T.Color("#fff")); }
    let nextBit = 0;

    const M = new T.Matrix4(), S = new T.Vector3(), E = new T.Quaternion(), zAxis = v(0.4, 0.3, 1).normalize();
    const state = { shape: "arch", palette: null, fullness: 85, sign: "" };
    let clock = calm ? 99 : 0, moving = true, yaw = 0, yawTo = 0, pitch = 0, pitchTo = 0, first = true, visible = true, raf = 0, last = 0;

    function drawSign() {
      const g = cv.getContext("2d"), words = (state.sign || "").trim().split(/\s+/).filter(Boolean);
      g.clearRect(0, 0, 1024, 1024);
      if (words.length) {
        const lines = [];
        words.forEach((w) => { const l = lines.length - 1; if (l >= 0 && (lines[l] + " " + w).length <= 8) lines[l] += " " + w; else lines.push(w); });
        let size = 300;
        const fit = () => { g.font = size + "px Shrikhand, Georgia, serif"; return Math.max(...lines.map((l) => g.measureText(l).width)) < 900 && lines.length * size * 0.98 < 760; };
        while (!fit() && size > 60) size -= 6;
        g.fillStyle = state.palette.signInk; g.textAlign = "center"; g.textBaseline = "middle";
        lines.forEach((l, i) => g.fillText(l, 512, 512 + (i - (lines.length - 1) / 2) * size * 0.98));
      }
      tex.needsUpdate = true;
    }

    function set(next) {
      const shapeChange = next.shape && next.shape !== state.shape;
      Object.assign(state, next);
      const pal = state.palette;
      const n = Math.round(130 + (MAX - 130) * (state.fullness / 100));
      const spots = layout(state.shape, n);
      B.forEach((b, i) => {
        b.p0.copy(b.p); b.q0.copy(b.q); b.s0 = b.s; b.c0.copy(b.c);
        const t = spots[i];
        if (t) { b.p1.copy(t.p); b.q1.copy(t.q); b.s1 = t.r; } else b.s1 = 0;
        b.c1.set(b.k ? pal.chrome : pal.balloons[b.pick]);
        if (first && t) { b.p0.copy(t.p); b.q0.copy(t.q); b.c0.copy(b.c1); }
        b.delay = first ? 0.15 + (t ? t.u : 0) * 1.5 : (t ? t.u : 0) * 0.45;
      });
      if (first || shapeChange) {
        board.geometry.dispose(); board.geometry = boardGeometry(state.shape);
        const y = state.shape === "ring" ? 1.78 : state.shape === "half" ? 1.5 : 1.64;
        board.position.set(state.shape === "half" ? 0.25 : 0, y, -0.62);
        sign.position.set(board.position.x, y + (state.shape === "ring" ? 0.05 : state.shape === "arch" ? -0.14 : 0.18), -0.545);
        sign.scale.setScalar(state.shape === "columns" ? 0.84 : state.shape === "arch" ? 0.82 : state.shape === "ring" ? 0.86 : 0.96);
        props.position.set(state.shape === "half" ? 1.25 : state.shape === "ring" ? 1.3 : state.shape === "columns" ? 0.55 : 0.8, 0, state.shape === "columns" ? 0.4 : state.shape === "ring" ? 0.85 : 0.55);
      }
      icing.color.set(pal.balloons[1]);
      drawSign();
      first = false; clock = calm ? 99 : 0; moving = true; wake();
    }

    const out = (t) => 1 - Math.pow(1 - t, 3);
    const back = (t) => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

    function step(dt) {
      let busy = false;
      if (moving) {
        clock += dt; moving = false;
        for (const b of B) {
          const t = Math.min(1, Math.max(0, (clock - b.delay) / 0.8));
          if (t < 1) moving = true;
          const e = out(t);
          b.p.lerpVectors(b.p0, b.p1, e); b.q.slerpQuaternions(b.q0, b.q1, e); b.c.lerpColors(b.c0, b.c1, e);
          b.s = Math.max(0, b.s0 + (b.s1 - b.s0) * back(t));
        }
        busy = true;
      }
      let popped = false;
      for (const b of B) if (b.pop > 0) { b.pop = Math.max(0, b.pop - dt); popped = true; }
      if (busy || popped) {
        B.forEach((b) => {
          // A popped balloon is gone for a while, then is blown up again
          const s = b.pop > 0.7 ? 0 : b.pop > 0 ? b.s * back(1 - b.pop / 0.7) : b.s;
          M.compose(b.p, b.q, S.setScalar(Math.max(s, 0.00001)));
          meshes[b.k].setMatrixAt(b.slot, M); meshes[b.k].setColorAt(b.slot, b.c);
        });
        meshes.forEach((m) => { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; m.boundingSphere = null; });
        renderer.shadowMap.needsUpdate = true; busy = true;
      }
      let flying = false;
      bits.forEach((q, i) => {
        if (q.life > 0) { q.life -= dt; q.d.y -= 6 * dt; q.p.addScaledVector(q.d, dt); q.a += dt * 14; flying = true; }
        M.compose(q.p, E.setFromAxisAngle(zAxis, q.a), S.setScalar(q.life > 0 ? Math.min(1, q.life * 3) : 0.00001));
        bitMesh.setMatrixAt(i, M);
      });
      bitMesh.instanceMatrix.needsUpdate = true;
      yaw += (yawTo - yaw) * Math.min(1, dt * 5); pitch += (pitchTo - pitch) * Math.min(1, dt * 5);
      return busy || flying || Math.abs(yawTo - yaw) + Math.abs(pitchTo - pitch) > 0.0008;
    }

    function place() {
      const d = camera.userData.d || 11;
      camera.position.set(Math.sin(yaw) * d, 1.95 + pitch * d, Math.cos(yaw) * d);
      camera.lookAt(0, 1.68, 0);
    }

    function frame(now) {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
      const more = step(dt); place(); renderer.render(scene, camera);
      if (more && visible && !document.hidden) raf = requestAnimationFrame(frame);
    }
    function wake() { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }

    function resize() {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      // On wide screens the setup sits in the right part, clear of the controls
      const left = opts.inset ? opts.inset(w) : 0, free = w - left;
      const need = 4.95, tall = 4.5, tan = Math.tan((28 * Math.PI) / 360);
      camera.userData.d = Math.max(tall / 2 / tan, need / 2 / (tan * (free / h))) + 0.4;
      camera.aspect = w / h;
      if (left) camera.setViewOffset(w, h, -left / 2, 0, w, h); else camera.clearViewOffset();
      camera.updateProjectionMatrix();
      wake();
    }

    // Pop on tap, look around on hover or sideways drag
    const ray = new T.Raycaster(), pt = new T.Vector2();
    let audio = null, down = null;
    function sound() {
      try {
        audio = audio || new (window.AudioContext || window.webkitAudioContext)();
        const len = audio.sampleRate * 0.09, buf = audio.createBuffer(1, len, audio.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 7);
        const src = audio.createBufferSource(), g = audio.createGain();
        src.buffer = buf; g.gain.value = 0.22; src.connect(g); g.connect(audio.destination); src.start();
      } catch (e) { /* no sound available */ }
    }
    function popAt(x, y) {
      const box = renderer.domElement.getBoundingClientRect();
      pt.set(((x - box.left) / box.width) * 2 - 1, -((y - box.top) / box.height) * 2 + 1);
      camera.updateMatrixWorld(); ray.setFromCamera(pt, camera);
      const hit = ray.intersectObjects(meshes)[0];
      if (!hit) return false;
      const b = B[map[meshes.indexOf(hit.object)][hit.instanceId]];
      if (b.pop > 0) return false;
      b.pop = 2.6; sound();
      for (let i = 0; i < 16; i++) {
        const q = bits[nextBit], a = Math.random() * 6.283, sp = 0.8 + Math.random() * 1.8;
        q.life = 0.5 + Math.random() * 0.4; q.p.copy(b.p).setZ(b.p.z + b.s); q.a = Math.random() * 6;
        q.d.set(Math.cos(a) * sp, Math.sin(a) * sp + 0.8, 0.6 + Math.random());
        bitMesh.setColorAt(nextBit, b.c); nextBit = (nextBit + 1) % BITS;
      }
      bitMesh.instanceColor.needsUpdate = true; wake();
      return true;
    }
    if (!opts.still) {
      const el = renderer.domElement;
      el.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY, yaw: yawTo }; });
      addEventListener("pointerup", (e) => {
        if (down && e.target === el && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8 && popAt(e.clientX, e.clientY) && opts.onPop) opts.onPop();
        down = null;
      });
      addEventListener("pointercancel", () => { down = null; });
      el.addEventListener("pointermove", (e) => {
        if (e.pointerType === "mouse" && !down && !calm) {
          yawTo = -(e.clientX / innerWidth - 0.6) * 0.42; pitchTo = (e.clientY / innerHeight - 0.5) * 0.07;
        } else if (down) yawTo = Math.max(-0.6, Math.min(0.6, down.yaw - (e.clientX - down.x) * 0.005));
        wake();
      });
      new IntersectionObserver((x) => { visible = x[0].isIntersecting; wake(); }).observe(host);
      document.addEventListener("visibilitychange", wake);
    }
    new ResizeObserver(resize).observe(host);
    resize();

    return {
      set, state, redrawSign() { drawSign(); wake(); },
      // Returns a PNG of the current setup on its wall colour
      picture(w, h, wallColour, caption) {
        const old = { d: camera.userData.d, a: camera.aspect, r: renderer.getPixelRatio(), y: yaw, p: pitch };
        const settle = moving; if (settle) { clock = 99; step(0.001); }
        yaw = 0; pitch = 0; renderer.setPixelRatio(1); renderer.setSize(w, h, false); camera.clearViewOffset();
        const tan = Math.tan((28 * Math.PI) / 360);
        camera.aspect = w / h; camera.userData.d = Math.max(4.1 / 2 / tan, 4.7 / 2 / (tan * (w / h))) + 0.4;
        camera.updateProjectionMatrix(); place(); renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera);
        const c = document.createElement("canvas"); c.width = w; c.height = h;
        const g = c.getContext("2d"); g.fillStyle = wallColour; g.fillRect(0, 0, w, h); g.drawImage(renderer.domElement, 0, 0, w, h);
        if (caption) { g.fillStyle = caption.colour; g.font = Math.round(h * 0.034) + "px Shrikhand, serif"; g.fillText(caption.text, w * 0.04, h * 0.962); }
        yaw = old.y; pitch = old.p; renderer.setPixelRatio(old.r); resize();
        return c;
      }
    };
  };
})();
