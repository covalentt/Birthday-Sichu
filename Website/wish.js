(() => {
  'use strict';

  const assets = new URL('wish-assets/', document.currentScript.src);
  const elevation = 23.5 * Math.PI / 180;
  const viewSize = 6.08;
  const focus = 1.69;
  const wick = 3.615;

  function loadScript(filename) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = new URL(filename, assets);
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
  }

  // Rings wrap around to the next column. Their common grid structure lets
  // the whole scene share three draw calls and avoids storing triangle indices.
  function readModel(T, encoded) {
    const raw = Uint8Array.from(atob(encoded), ch => ch.charCodeAt(0));
    const data = new DataView(raw.buffer);
    const groups = Array.from({length: 3}, () => ({points: [], colors: [], indices: []}));
    let cursor = 0;
    while (cursor < data.byteLength) {
      const rows = data.getUint16(cursor, true);
      const columns = data.getUint16(cursor + 2, true);
      const color = new T.Color().setRGB(raw[cursor + 4] / 255, raw[cursor + 5] / 255,
        raw[cursor + 6] / 255, T.SRGBColorSpace);
      const {points, colors, indices} = groups[raw[cursor + 7]];
      cursor += 8;
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          const x = data.getInt16(cursor, true) / 8000;
          const y = data.getInt16(cursor + 2, true) / 8000;
          const z = data.getInt16(cursor + 4, true) / 8000;
          const ambient = raw[cursor + 6] / 255;
          cursor += 7;
          const i = points.length / 3;
          const j = column + 1 === columns ? i - column : i + 1;
          points.push(x, z, -y);
          colors.push(color.r * ambient, color.g * ambient, color.b * ambient);
          if (row + 1 < rows) indices.push(i, j, j + columns, i, j + columns, i + columns);
        }
      }
    }

    return groups.map(({points, colors, indices}, index) => {
      const geometry = new T.BufferGeometry();
      geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3));
      geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
      geometry.setIndex(indices);
      geometry.computeVertexNormals();
      const material = new T.MeshPhongMaterial({
        vertexColors: true,
        shininess: [14, 50, 68][index],
        specular: [0x21110c, 0x4a3833, 0xb58074][index]
      });
      const mesh = new T.Mesh(geometry, material);
      mesh.castShadow = mesh.receiveShadow = true;
      return mesh;
    });
  }

  function buildScene(T, canvas, context, geometry) {
    const renderer = new T.WebGLRenderer({canvas, context, alpha: true, antialias: true});
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    // Orbit the camera, keeping the cake and its studio lights in fixed alignment.
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    const half = viewSize / 2;
    const camera = new T.OrthographicCamera(-half, half, half, -half, 0.1, 25);
    const scene = new T.Scene();
    const key = new T.DirectionalLight(0xfff2e8, 1.66);
    key.position.set(-3.5, 7, 4.5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, {left: -3, right: 3, top: 4, bottom: -3, near: 2, far: 14});
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.normalBias = 0.009;
    key.shadow.bias = -0.00022;
    const rim = new T.DirectionalLight(0xffe5db, 1.25);
    rim.position.set(4, 3, -3);
    const fill = new T.DirectionalLight(0xfff9ff, 0.53);
    fill.position.set(3, 2, 5);
    const warmth = new T.PointLight(0xff8d33, 1.9, 2.7);
    warmth.position.set(0, wick + 0.14, 0.08);
    const ambient = new T.HemisphereLight(0xfffafa, 0xffd2d6, 1.93);
    scene.add(key, rim, fill, warmth, ambient, ...readModel(T, geometry));

    return (size, yaw, pitch, light) => {
      if (size !== canvas.width) renderer.setSize(size, size, false);
      camera.position.set(10 * Math.sin(yaw) * Math.cos(pitch), focus + 10 * Math.sin(pitch),
        10 * Math.cos(yaw) * Math.cos(pitch));
      camera.lookAt(0, focus, 0);
      warmth.intensity = light * 1.9;
      renderer.render(scene, camera);
    };
  }

  function drawWick(ctx, time, pitch, light, smokeAge) {
    ctx.clearRect(0, 0, 1000, 1000);
    ctx.save();
    ctx.translate(503, 500 - 1000 * (wick - focus) * Math.cos(pitch) / viewSize);
    if (light > 0) {
      ctx.scale(light, light);
      const halo = ctx.createRadialGradient(0, -42, 0, 0, -42, 130);
      halo.addColorStop(0, '#fff6aaff');
      halo.addColorStop(.35, '#ffb53777');
      halo.addColorStop(1, '#ffb53700');
      ctx.fillStyle = halo;
      ctx.fillRect(-135, -175, 270, 270);
      const tip = 8 * Math.sin(time * 4) + 4 * Math.cos(time * 7);
      const height = 85 + 4 * Math.cos(time * 8.6) + 3 * Math.sin(time * 12);
      const fire = ctx.createLinearGradient(0, -height, 0, 0);
      fire.addColorStop(0, '#ff7720');
      fire.addColorStop(.58, '#ffb323');
      fire.addColorStop(1, '#fff9c5');
      ctx.fillStyle = fire;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.bezierCurveTo(-42, -11, tip - 7, -height + 19, tip, -height);
      ctx.bezierCurveTo(tip + 1, -height + 29, 46, -13, 0, 2);
      ctx.fill();
      ctx.fillStyle = '#ffffea';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-23, -7, -1, -39, tip * .3, -47);
      ctx.bezierCurveTo(tip * .3, -27, 24, -7, 0, 0);
      ctx.fill();
    } else if (smokeAge < 1.4) {
      ctx.lineCap = 'round';
      for (let i = 0; i < 36; i++) {
        const age = (smokeAge - i * .014);
        if (age <= 0 || age > .86) continue;
        const x = Math.sin(age * 8 + time * 1.6) * 35 * age;
        ctx.fillStyle = 'rgba(136,82,102,' + (.105 * (1 - age / .86)) + ')';
        ctx.beginPath();
        ctx.arc(x, -age * 169, 3 + 11 * age, 0, 2 * Math.PI);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  window.createWishCake = function createWishCake(container) {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const stage = document.createElement('div');
    stage.style.cssText = 'position:relative;width:100%;height:100%;cursor:url("art/pointer.svg") 5 2,pointer;user-select:none;';
    const shadow = document.createElement('div');
    shadow.style.cssText = 'position:absolute;inset:57% 4% 7%;background:radial-gradient(ellipse closest-side,#7f2e4566 25%,#a0445426 76%,transparent);';
    const photo = new Image();
    photo.alt = '';
    photo.draggable = false;
    photo.src = new URL('cake.webp', assets);
    const model = document.createElement('canvas');
    const flame = document.createElement('canvas');
    flame.width = flame.height = 1000;
    const ctx = flame.getContext('2d');
    for (const layer of [photo, model, flame]) {
      layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
      layer.setAttribute('aria-hidden', 'true');
    }
    stage.append(shadow, photo, model, flame);
    container.appendChild(stage);
    let render = null;
    let lit = true;
    let visible = true;
    let targetX = 0, targetY = 0, turn = 0, tilt = 0;
    let changedAt = -Infinity;
    let lastFrame = 0;
    let frame = 0;
    let size = 1;

    function schedule() {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
    }

    function draw(now) {
      frame = 0;
      if (document.hidden || !visible) return;
      if (!motion.matches && now - lastFrame < 31) return schedule();
      const time = motion.matches ? 0 : now / 1000;
      const age = motion.matches ? Infinity : (now - changedAt) / 1000;
      const strength = lit ? Math.min(1, age * 5) : Math.max(0, 1 - age * 8);
      const easing = 1 - Math.exp((lastFrame - now) / 185);
      lastFrame = now;
      turn += easing * (targetX - turn);
      tilt += easing * (targetY - tilt);
      let pitch = elevation + (render && !motion.matches ? tilt * .071 : 0);
      if (render) {
        const yaw = motion.matches ? 0 : turn * .44 + Math.sin(time * .61) * .045;
        try {
          render(size, yaw, pitch, strength);
          photo.style.visibility = 'hidden';
        } catch {
          useStill();
          pitch = elevation;
        }
      }
      drawWick(ctx, time, pitch, strength, age);
      if (!motion.matches && (render || lit || age < 1.4)) schedule();
    }

    function measure() {
      size = Math.max(1, Math.min(1350, Math.round(stage.clientWidth * Math.min(devicePixelRatio, 2))));
      schedule();
    }

    function change(value) {
      if (lit === value) return;
      lit = value;
      stage.setAttribute('aria-label', lit ? 'Blow out the candle · 吹灭蜡烛' : 'Light the candle · 点燃蜡烛');
      changedAt = performance.now();
      schedule();
    }

    function toggle() {
      container.dispatchEvent(new CustomEvent('cakeclick'));
    }

    if (!container.matches('button')) {
      stage.setAttribute('role', 'button');
      stage.setAttribute('aria-label', 'Blow out the candle · 吹灭蜡烛');
      stage.tabIndex = 0;
      stage.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          if (!event.repeat) toggle();
        }
      });
    }
    container.addEventListener('click', toggle);
    stage.addEventListener('pointermove', event => {
      const rect = stage.getBoundingClientRect();
      targetX = 2 * (event.clientX - rect.left) / rect.width - 1;
      targetY = 1 - 2 * (event.clientY - rect.top) / rect.height;
    });
    stage.addEventListener('pointerleave', () => { targetX = targetY = 0; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        schedule();
      }).observe(stage);
    }
    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(stage);
    else window.addEventListener('resize', measure);
    document.addEventListener('visibilitychange', schedule);
    motion.addEventListener?.('change', schedule);
    measure();

    function useStill() {
      render = null;
      photo.style.visibility = 'visible';
      model.style.display = 'none';
      schedule();
    }
    model.addEventListener('webglcontextlost', useStill);
    async function load() {
      const options = {alpha: true, antialias: true, powerPreference: 'low-power'};
      const context = model.getContext('webgl2', options) || model.getContext('webgl', options);
      if (!context) return useStill();
      await Promise.all([loadScript('three.min.js'), loadScript('cake-model.js')]);
      render = buildScene(window.THREE, model, context, window.wishCakeGeometry);
      schedule();
    }
    load().catch(useStill);
    return {blow: () => change(false), relight: () => change(true)};
  };
})();
