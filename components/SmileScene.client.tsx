"use client";

import { useEffect, useRef, useState } from "react";
import { smilePath } from "./hero-smile-path";
import styles from "./smile-scene.module.css";

type Three = typeof import("three");

// The smile is the lower arc of a circle, like the BeSmile logo.
const RADIUS = 1.72;
const ARC_START = Math.PI * 1.19;
const ARC_END = Math.PI * 1.81;
const SMILE_Y = 1.34;

function arcPoint(u: number, offset = 0) {
  const theta = ARC_START + (ARC_END - ARC_START) * u;
  const r = RADIUS + offset;
  return [Math.cos(theta) * r, Math.sin(theta) * r] as const;
}

// A dark studio with teal and white softboxes, baked once into the environment map.
function studio(T: Three) {
  const scene = new T.Scene();
  const disposables: { dispose(): void }[] = [];
  const room = new T.SphereGeometry(12, 32, 16);
  const roomMaterial = new T.MeshBasicMaterial({ color: 0x041014, side: T.BackSide });
  scene.add(new T.Mesh(room, roomMaterial));
  disposables.push(room, roomMaterial);
  const panel = (color: number, power: number, w: number, h: number, x: number, y: number, z: number) => {
    const geometry = new T.PlaneGeometry(w, h);
    const material = new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power), side: T.DoubleSide });
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
    disposables.push(geometry, material);
  };
  panel(0xffffff, 7, 9, 1.2, 0, 7, 2);
  panel(0xffffff, 14, .7, 6, 3.6, 1, 6);
  panel(0xffffff, 10, .5, 5, -4.2, 1.5, 5);
  panel(0x9ee6f5, 5, 1.6, 10, -7, 0, 1);
  panel(0x0a6b86, 9, 5, 10, 7, 1, -1);
  panel(0x0fa3c4, 4, 12, 1.4, 0, -6, 3);
  panel(0x7fd3e6, 3, 12, 1.2, 0, -1, -7);
  return { scene, dispose: () => disposables.forEach(item => item.dispose()) };
}

const DUST_VERTEX = /* glsl */ `
  attribute float seed;
  uniform float uTime;
  uniform float uPixel;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    p.y = mod(p.y + uTime * (.04 + seed * .07) + 2.4, 4.8) - 2.4;
    p.x += sin(uTime * .3 + seed * 20.) * .1;
    vec4 mv = modelViewMatrix * vec4(p, 1.);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (1.4 + seed * 3.2) * uPixel * (7. / -mv.z);
    vAlpha = (.18 + .5 * seed) * smoothstep(2.4, 1.5, abs(p.y)) * (.55 + .45 * sin(uTime * 1.2 + seed * 30.));
  }
`;
const DUST_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    vec2 p = gl_PointCoord * 2. - 1.;
    float d = dot(p, p);
    if (d > 1.) discard;
    gl_FragColor = vec4(uColor, exp(-d * 4.) * vAlpha);
    #include <colorspace_fragment>
  }
`;
const SPARKLE_VERTEX = /* glsl */ `
  attribute float seed;
  attribute float size;
  uniform float uTime;
  uniform float uPixel;
  uniform float uIntro;
  varying float vGlow;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.);
    gl_Position = projectionMatrix * mv;
    float cycle = fract(uTime * .14 + seed);
    float flash = smoothstep(0., .06, cycle) * (1. - smoothstep(.06, .32, cycle));
    vGlow = flash * uIntro;
    gl_PointSize = size * uPixel * (.35 + .85 * flash);
  }
`;
const SPARKLE_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  varying float vGlow;
  void main() {
    vec2 p = gl_PointCoord * 2. - 1.;
    float core = exp(-dot(p, p) * 16.);
    float rays = exp(-abs(p.x) * 26.) * (1. - abs(p.y)) + exp(-abs(p.y) * 26.) * (1. - abs(p.x));
    float diagonal = (exp(-abs(p.x - p.y) * 34.) + exp(-abs(p.x + p.y) * 34.)) * max(0., 1. - length(p)) * .35;
    float a = clamp(core + rays + diagonal, 0., 1.) * vGlow;
    gl_FragColor = vec4(uColor, a);
    #include <colorspace_fragment>
  }
`;
const easeOut = (x: number) => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 4);

export default function SmileScene() {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let disposed = false;
    let teardown = () => {};

    async function start(el: HTMLDivElement) {
      try {
        const [T, { SVGLoader }] = await Promise.all([import("three"), import("three/addons/loaders/SVGLoader.js")]);
        if (disposed) return;
        const mobile = matchMedia("(max-width: 860px)").matches;
        const motion = matchMedia("(prefers-reduced-motion: reduce)");
        const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
        renderer.setClearColor(0x000000, 0);
        renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
        renderer.toneMapping = T.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        el.appendChild(renderer.domElement);

        const scene = new T.Scene();
        const camera = new T.PerspectiveCamera(30, 1, .1, 40);
        camera.position.set(0, .2, 8.3);
        camera.lookAt(0, 0, 0);

        const generator = new T.PMREMGenerator(renderer);
        const env = studio(T);
        const envTarget = generator.fromScene(env.scene, .015);
        scene.environment = envTarget.texture;
        env.dispose();
        generator.dispose();

        const group = new T.Group();
        scene.add(group);

        const svg = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${smilePath}"/></svg>`);
        const geometry = new T.ExtrudeGeometry(SVGLoader.createShapes(svg.paths[0]), {
          depth: 3, bevelEnabled: true, bevelSize: .35, bevelThickness: .55, bevelSegments: 4, curveSegments: 28,
        });
        geometry.center();
        geometry.rotateX(Math.PI);
        geometry.scale(.074, .074, .074);
        // Polished pearl: mirror-like reflections with a soft iridescent film.
        const material = new T.MeshPhysicalMaterial({
          color: 0xeaf8fb,
          roughness: .08,
          metalness: .55,
          clearcoat: 1,
          clearcoatRoughness: .02,
          iridescence: 1,
          iridescenceIOR: 1.45,
          iridescenceThicknessRange: [180, 640],
          sheen: 1,
          sheenColor: new T.Color(0x9ee6f5),
          sheenRoughness: .25,
          envMapIntensity: 1.5,
        });
        const smile = new T.Mesh(geometry, material);
        group.add(smile);

        // Classic "clean teeth" glints along the smile.
        const glints: [number, number, number, number][] = [[.03, .02, .3, 64], [.3, .22, .32, 36], [.64, .2, .32, 46], [.97, .02, .28, 56], [.5, -.26, .26, 28]];
        const sparklePositions = new Float32Array(glints.length * 3);
        const sparkleSeeds = new Float32Array(glints.length);
        const sparkleSizes = new Float32Array(glints.length);
        glints.forEach(([u, offset, z, size], index) => {
          const [x, y] = arcPoint(u, offset);
          sparklePositions.set([x, y + SMILE_Y, z], index * 3);
          sparkleSeeds[index] = index / glints.length + .07 * index;
          sparkleSizes[index] = size;
        });
        const sparkleGeometry = new T.BufferGeometry();
        sparkleGeometry.setAttribute("position", new T.BufferAttribute(sparklePositions, 3));
        sparkleGeometry.setAttribute("seed", new T.BufferAttribute(sparkleSeeds, 1));
        sparkleGeometry.setAttribute("size", new T.BufferAttribute(sparkleSizes, 1));
        const sparkleMaterial = new T.ShaderMaterial({
          uniforms: { uTime: { value: 0 }, uPixel: { value: renderer.getPixelRatio() }, uIntro: { value: 0 }, uColor: { value: new T.Color(0xffffff) } },
          vertexShader: SPARKLE_VERTEX, fragmentShader: SPARKLE_FRAGMENT,
          transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending,
        });
        const sparkles = new T.Points(sparkleGeometry, sparkleMaterial);
        sparkles.renderOrder = 2;
        group.add(sparkles);

        const dustCount = mobile ? 90 : 220;
        const dustPositions = new Float32Array(dustCount * 3);
        const dustSeeds = new Float32Array(dustCount);
        for (let i = 0; i < dustCount; i++) {
          dustPositions.set([(Math.random() - .5) * 6.4, (Math.random() - .5) * 4.8, -2.4 + Math.random() * 3.6], i * 3);
          dustSeeds[i] = Math.random();
        }
        const dustGeometry = new T.BufferGeometry();
        dustGeometry.setAttribute("position", new T.BufferAttribute(dustPositions, 3));
        dustGeometry.setAttribute("seed", new T.BufferAttribute(dustSeeds, 1));
        const dustMaterial = new T.ShaderMaterial({
          uniforms: { uTime: { value: 0 }, uPixel: { value: renderer.getPixelRatio() }, uColor: { value: new T.Color(0xbfeaf3) } },
          vertexShader: DUST_VERTEX, fragmentShader: DUST_FRAGMENT,
          transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        });
        const dust = new T.Points(dustGeometry, dustMaterial);
        scene.add(dust);

        // Teal back light draws a thin rim along the edges.
        const rim = new T.DirectionalLight(0x5ed2ec, 3.2);
        rim.position.set(-2.5, -1.5, -4);
        scene.add(rim);
        const rimRight = new T.DirectionalLight(0x9ee6f5, 2);
        rimRight.position.set(3, 1, -3);
        scene.add(rimRight);

        // A small moving light sweeps a specular glint across the enamel.
        const glint = new T.PointLight(0xffffff, 0, 7, 2);
        scene.add(glint);

        let visible = true, frame = 0, last = 0, elapsed = 0;
        let targetX = 0, targetY = 0, pointerX = 0, pointerY = 0;
        const render = () => renderer.render(scene, camera);

        const pose = (t: number, intro: number) => {
          const settle = 1 - intro;
          pointerX += (targetX - pointerX) * .05;
          pointerY += (targetY - pointerY) * .05;
          const rect = el.getBoundingClientRect();
          const scroll = Math.min(Math.max(-rect.top / Math.max(rect.height, 1), 0), 1);
          group.rotation.set(
            -.3 + Math.sin(t * .5) * .05 + pointerY * .16 + scroll * .45 + settle * .6,
            Math.sin(t * .32) * .16 + pointerX * .28 + settle * 1.4,
            Math.sin(t * .27) * .03 - settle * .5,
          );
          group.position.y = Math.sin(t * .8) * .06 + scroll * .5;
          group.scale.setScalar(.6 + .4 * intro);
          dust.rotation.y = pointerX * .12;
          dust.rotation.x = pointerY * .08;

          const sweep = (t % 7) / 7;
          const along = Math.min(Math.max((sweep - .1) / .55, 0), 1);
          const [gx, gy] = arcPoint(along, .1);
          glint.position.set(gx, gy + SMILE_Y + group.position.y, 1.2);
          glint.intensity = Math.pow(Math.sin(Math.PI * along), 2) * 14 * intro;

          sparkleMaterial.uniforms.uTime.value = t;
          sparkleMaterial.uniforms.uIntro.value = easeOut((t - 1.4) / 1);
          dustMaterial.uniforms.uTime.value = t;
        };

        const resize = () => {
          const width = el.clientWidth, height = el.clientHeight;
          if (!width || !height) return;
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
          render();
        };
        const tick = (time: number) => {
          if (disposed || !visible || document.hidden || motion.matches) { frame = 0; return; }
          frame = requestAnimationFrame(tick);
          if (time - last < (mobile ? 1000 / 40 : 1000 / 70)) return;
          elapsed += Math.min((time - last) / 1000, .05);
          last = time;
          pose(elapsed, easeOut(elapsed / 2.2));
          render();
        };
        const resume = () => {
          if (motion.matches) {
            cancelAnimationFrame(frame); frame = 0;
            pose(6, 1); render();
          } else if (!visible || document.hidden) {
            cancelAnimationFrame(frame); frame = 0;
          } else if (!frame) {
            last = performance.now();
            frame = requestAnimationFrame(tick);
          }
        };
        const move = (event: PointerEvent) => {
          if (event.pointerType !== "mouse") return;
          targetX = Math.max(-1, Math.min(1, (event.clientX / innerWidth - .5) * 2));
          targetY = Math.max(-1, Math.min(1, (event.clientY / innerHeight - .5) * 2));
        };
        const lost = (event: Event) => { event.preventDefault(); cancelAnimationFrame(frame); frame = 0; setReady(false); };
        const restored = () => { resize(); setReady(true); resume(); };

        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(el);
        const visibilityObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; resume(); });
        visibilityObserver.observe(el);
        document.addEventListener("visibilitychange", resume);
        motion.addEventListener("change", resume);
        addEventListener("pointermove", move, { passive: true });
        renderer.domElement.addEventListener("webglcontextlost", lost);
        renderer.domElement.addEventListener("webglcontextrestored", restored);

        resize();
        resume();
        setReady(true);

        teardown = () => {
          cancelAnimationFrame(frame);
          resizeObserver.disconnect();
          visibilityObserver.disconnect();
          document.removeEventListener("visibilitychange", resume);
          motion.removeEventListener("change", resume);
          removeEventListener("pointermove", move);
          renderer.domElement.removeEventListener("webglcontextlost", lost);
          renderer.domElement.removeEventListener("webglcontextrestored", restored);
          [geometry, sparkleGeometry, dustGeometry].forEach(item => item.dispose());
          [material, sparkleMaterial, dustMaterial].forEach(item => item.dispose());
          envTarget.dispose();
          renderer.dispose();
          renderer.forceContextLoss();
          renderer.domElement.remove();
        };
        if (disposed) teardown();
      } catch {
        teardown();
        // The vector smile stays visible when WebGL is unavailable.
      }
    }

    // Start after the headline has painted so the 3D scene never delays it.
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
    const cancelIdle = window.cancelIdleCallback ?? window.clearTimeout;
    const handle = idle(() => { void start(element); }, { timeout: 1200 });
    return () => { disposed = true; cancelIdle(handle); teardown(); };
  }, []);

  return (
    <div className={styles.root} aria-hidden="true">
      <div className={styles.fallback} data-hidden={ready}><svg viewBox="33 -2 50 25" fill="#d8ebed"><path d={smilePath} /></svg></div>
      <div className={styles.canvas} ref={host} data-ready={ready} />
    </div>
  );
}
