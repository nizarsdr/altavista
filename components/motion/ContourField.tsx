"use client";

import { useEffect, useRef } from "react";

/**
 * Contour-line topography: a fragment shader draws iso-lines of a slowly
 * drifting fractal height field, like a survey map. Lines tighten as the
 * host section scrolls through the viewport (u_tight).
 *
 * - Lazy: WebGL starts only when the canvas is near the viewport and pauses
 *   when it leaves.
 * - Reduced motion: a single static frame.
 * - Mobile / low DPR: half resolution and 30 fps.
 * - No WebGL: falls back to nothing (the section reads fine without it).
 */
type Props = {
  ink?: "navy" | "white";
  opacity?: number;
  density?: number; // contour levels across the field
  scale?: number; // noise zoom
  speed?: number;
  seed?: number;
  className?: string;
  /** react to scroll position of the parent element */
  scrollTighten?: boolean;
};

const VERT = `
attribute vec2 p;
void main(){ gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAG = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform float u_tight;
uniform float u_density;
uniform float u_scale;
uniform float u_seed;
uniform vec3 u_ink;
uniform float u_alpha;

vec2 hash(vec2 p){
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p + u_seed) * 43758.5453123);
}
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(dot(hash(i), f), dot(hash(i + vec2(1,0)), f - vec2(1,0)), u.x),
             mix(dot(hash(i + vec2(0,1)), f - vec2(0,1)), dot(hash(i + vec2(1,1)), f - vec2(1,1)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 5; i++){ v += a * noise(p); p = r * p * 2.02; a *= 0.5; }
  return v;
}
void main(){
  vec2 uv = gl_FragCoord.xy / u_res.y;
  float t = u_time * 0.018;
  vec2 q = uv * u_scale + vec2(t, -t * 0.6);
  // domain warp for terrain-like forms
  vec2 w = vec2(fbm(q + vec2(1.7, 9.2) + t), fbm(q + vec2(8.3, 2.8) - t));
  float h = fbm(q + w * 0.9) + uv.y * 0.15;
  float levels = u_density * (1.0 + u_tight * 0.8);
  float v = h * levels;
  float dist = 0.5 - abs(fract(v) - 0.5); // 0 on a contour
  float d = max(fwidth(v), 1e-3);
  float line = 1.0 - smoothstep(0.0, d * 1.2, dist);
  // every fifth line is a major contour
  float dm = (0.5 - abs(fract(v / 5.0) - 0.5)) * 5.0;
  float major = 1.0 - step(0.5, dm);
  float a = clamp(line * u_alpha * (0.55 + major * 0.45), 0.0, 1.0);
  gl_FragColor = vec4(u_ink * a, a);
}
`;

export function ContourField({
  ink = "navy",
  opacity = 0.16,
  density = 9,
  scale = 1.6,
  speed = 1,
  seed = 0,
  className = "",
  scrollTighten = true,
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true });
    if (!gl || gl.isContextLost()) return;
    gl.getExtension("OES_standard_derivatives");

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const U = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = U("u_res"), uTime = U("u_time"), uTight = U("u_tight");
    gl.uniform1f(U("u_density"), density);
    gl.uniform1f(U("u_scale"), scale);
    gl.uniform1f(U("u_seed"), seed);
    gl.uniform3fv(U("u_ink"), ink === "white" ? [1, 1, 1] : [0.078, 0.11, 0.169]);
    gl.uniform1f(U("u_alpha"), opacity);

    const mobile = window.matchMedia("(max-width: 768px), (pointer: coarse)").matches;
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = mobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    const frameMs = mobile ? 1000 / 30 : 1000 / 60;

    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
    };
    resize();
    const ro = new ResizeObserver(() => {
      resize();
      if (rm) draw(0);
    });
    ro.observe(canvas);

    let tight = 0;
    const host = canvas.parentElement!;
    const draw = (time: number) => {
      if (scrollTighten) {
        const r = host.getBoundingClientRect();
        const vh = window.innerHeight;
        const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
        tight += (p - tight) * 0.08;
      }
      gl.uniform1f(uTime, (time / 1000) * speed + seed * 13.0);
      gl.uniform1f(uTight, tight);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    let raf = 0, last = 0, running = false;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (t - last < frameMs) return;
      last = t;
      draw(t);
    };
    const start = () => {
      if (running || rm) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    if (rm) draw(4000);
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { rootMargin: "200px" });
    io.observe(canvas);
    const vis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", vis);

    // fade in once the first frame is drawn
    requestAnimationFrame(() => canvas.style.setProperty("opacity", "1"));

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", vis);
      // Free GPU resources but keep the context: React StrictMode re-runs this
      // effect on the same <canvas>, and a lost context would paint blank.
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, [ink, opacity, density, scale, speed, seed, scrollTighten]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full opacity-0 transition-opacity duration-[1400ms] ${className}`}
    />
  );
}
