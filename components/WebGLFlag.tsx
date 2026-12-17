"use client";

import { useEffect, useMemo, useRef } from "react";

interface WebGLFlagProps {
  imageSrc?: string;
  mode?: "Waving" | "Still";
  shape?: "Rectangular" | "Square";
  windStrength?: number;
  speed?: number;
  weaveIntensity?: number;
  sheen?: number;
  brightness?: number;
  shading?: number;
  style?: React.CSSProperties;
}

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Failed to create shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader) || "Unknown shader compile error";
    gl.deleteShader(shader);
    throw new Error(info);
  }
  return shader;
}

function createProgram(
  gl: WebGL2RenderingContext,
  vertexSrc: string,
  fragmentSrc: string
): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertexSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSrc);
  const prog = gl.createProgram();
  if (!prog) throw new Error("Failed to create program");
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(prog) || "Unknown link error";
    gl.deleteProgram(prog);
    throw new Error(info);
  }
  return prog;
}

function buildGrid(cols: number, rows: number) {
  const vertices: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c <= cols; c++) {
      const u = c / cols;
      const v = r / rows;
      vertices.push(u, v);
      uvs.push(u, v);
    }
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = r * (cols + 1) + c;
      const b = a + 1;
      const cIdx = a + cols + 1;
      const d = cIdx + 1;
      indices.push(a, cIdx, b, b, cIdx, d);
    }
  }
  return {
    vertices: new Float32Array(vertices),
    uvs: new Float32Array(uvs),
    indices: new Uint32Array(indices),
  };
}

function fillFallbackTexture(
  gl: WebGL2RenderingContext,
  tex: WebGLTexture | null
) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return tex;
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, "#4f8cff");
  grad.addColorStop(0.5, "#8b5cf6");
  grad.addColorStop(1, "#f59e0b");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 20; i++) {
    ctx.fillRect(i * 16, 0, 8, 256);
    ctx.fillRect(0, i * 16, 256, 8);
  }
  const targetTex = tex ?? gl.createTexture();
  if (!targetTex) return null;
  gl.bindTexture(gl.TEXTURE_2D, targetTex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  gl.bindTexture(gl.TEXTURE_2D, null);
  return targetTex;
}

export default function WebGLFlag({
  imageSrc = "/assets/images/ea6WAeUsN6PJaauIQhAYB0hyDQ.webp",
  mode = "Waving",
  shape = "Rectangular",
  windStrength = 2,
  speed = 3,
  weaveIntensity = 1,
  sheen = 1,
  brightness = 1.21,
  shading = 0.51,
  style,
}: WebGLFlagProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glRef = useRef<WebGL2RenderingContext | null>(null);
  const texRef = useRef<WebGLTexture | null>(null);
  const renderNowRef = useRef<(() => void) | null>(null);
  const imgAspectRef = useRef<number>(1);
  const planeAspectRef = useRef<number>(shape === "Square" ? 1 : 1.5);
  const uvScaleRef = useRef<[number, number]>([1, 1]);
  const uvOffsetRef = useRef<[number, number]>([0, 0]);
  const texGenerationRef = useRef<number>(0);

  const paramsRef = useRef({
    mode,
    windStrength,
    speed,
    weaveIntensity,
    sheen,
    brightness,
    shading,
  });

  const shaders = useMemo(
    () => ({
      vertex: `#version 300 es
precision highp float;
layout(location=0) in vec2 aPos;
layout(location=1) in vec2 aUV;
uniform float uTime;
uniform float uCanvasAspect;
uniform float uPlaneAspect;
uniform float uAmbientAmp;
uniform float uSpeed;
uniform vec2 uGustCenter;
uniform vec2 uGustVelocity;
uniform float uGustStrength;
out vec2 vUV;
out vec3 vNormal;
out vec3 vPos;
out vec3 vTangent;

void main() {
    float u = aUV.x;
    float v = aUV.y;
    float t = uTime * uSpeed;

    float c1 = cos(10.0*u + 2.3*t + 1.5*v);
    float c2 = cos(16.0*u - 3.1*t + 0.8*v);
    float c3 = cos(22.0*u + 12.0*v + 1.7*t);

    float s1 = sin(10.0*u + 2.3*t + 1.5*v);
    float s2 = sin(16.0*u - 3.1*t + 0.8*v);
    float s3 = sin(22.0*u + 12.0*v + 1.7*t);

    float ambient = uAmbientAmp * (0.55*s1 + 0.30*s2 + 0.15*s3);
    float dhdu = uAmbientAmp * (0.55*10.0*c1 + 0.30*16.0*c2 + 0.15*22.0*c3);
    float dhdv = uAmbientAmp * (0.55*1.5*c1 + 0.30*0.8*c2 + 0.15*12.0*c3);

    vec2 d = vec2(u, v) - uGustCenter;
    float sigma = 20.0;
    float G = exp(-dot(d, d) * sigma);

    float vMag = length(uGustVelocity);
    float vBlend = smoothstep(0.01, 0.22, vMag);
    vec2 vDir = vMag > 0.0001 ? normalize(uGustVelocity) : vec2(0.86, 0.34);
    vec2 dir = normalize(mix(vec2(0.86, 0.34), vDir, vBlend));
    vec2 perp = vec2(-dir.y, dir.x);

    float p1 = dot(d, dir) * 13.0 - 2.4 * t;
    float p2 = dot(d, perp) * 10.5 - 1.7 * t + 1.4;
    float p3 = dot(d, normalize(dir + perp * 0.45)) * 15.0 + 1.1 * t + 0.8;

    float n1 = sin(7.0*u + 5.0*v + 1.3*t);
    float n2 = sin(13.0*u - 9.0*v - 0.7*t);
    float n3 = sin(19.0*u + 17.0*v + 0.31*t);
    float noiseM = 0.50 + 0.28*n1 + 0.14*n2 + 0.08*n3;
    float dNoiseDu = 0.28*cos(7.0*u + 5.0*v + 1.3*t)*7.0 + 0.14*cos(13.0*u - 9.0*v - 0.7*t)*13.0 + 0.08*cos(19.0*u + 17.0*v + 0.31*t)*19.0;
    float dNoiseDv = 0.28*cos(7.0*u + 5.0*v + 1.3*t)*5.0 + 0.14*cos(13.0*u - 9.0*v - 0.7*t)*-9.0 + 0.08*cos(19.0*u + 17.0*v + 0.31*t)*17.0;

    float w = 0.50*sin(p1) + 0.30*sin(p2) + 0.20*sin(p3);
    float dWdu = 0.50*cos(p1)*(13.0*dir.x) + 0.30*cos(p2)*(10.5*perp.x) + 0.20*cos(p3)*(15.0*normalize(dir + perp * 0.45).x);
    float dWdv = 0.50*cos(p1)*(13.0*dir.y) + 0.30*cos(p2)*(10.5*perp.y) + 0.20*cos(p3)*(15.0*normalize(dir + perp * 0.45).y);

    float r = length(d);
    float pr = r * 19.0 - 1.35 * t;
    float radialBlend = 1.0 - vBlend;
    float radial = sin(pr) * radialBlend;
    float invR = 1.0 / max(r, 0.0008);
    float dRdu = d.x * invR;
    float dRdv = d.y * invR;
    float dRadialDu = cos(pr) * 19.0 * dRdu * radialBlend;
    float dRadialDv = cos(pr) * 19.0 * dRdv * radialBlend;

    float gustPattern = w * (0.78 + 0.22 * noiseM) + 0.18 * radial;
    float dPatternDu = dWdu * (0.78 + 0.22 * noiseM) + w * 0.22 * dNoiseDu + 0.18 * dRadialDu;
    float dPatternDv = dWdv * (0.78 + 0.22 * noiseM) + w * 0.22 * dNoiseDv + 0.18 * dRadialDv;

    float gustAmp = uGustStrength * 0.085;
    float gust = gustAmp * G * gustPattern;
    float dGdu = -2.0 * sigma * d.x * G;
    float dGdv = -2.0 * sigma * d.y * G;
    dhdu += gustAmp * (dGdu * gustPattern + G * dPatternDu);
    dhdv += gustAmp * (dGdv * gustPattern + G * dPatternDv);

    float z = ambient + gust;

    float s = 2.0 * v - 1.0;
    float absS = abs(s);
    float uPow = pow(u, 1.2);
    float edgeTerm = pow(absS, 1.7);
    float edgeMix = 0.2 + 0.8 * edgeTerm;
    float envelope = uPow * edgeMix;
    float dUPowDu = 1.2 * pow(max(u, 0.0001), 0.2);
    float signS = s < 0.0 ? -1.0 : 1.0;
    float dEdgeTermDv = 1.7 * pow(max(absS, 0.0001), 0.7) * signS * 2.0;
    float dEnvelopeDu = dUPowDu * edgeMix;
    float dEnvelopeDv = uPow * 0.8 * dEdgeTermDv;

    float latWaveX = 0.65 * s1 + 0.25 * s2 + 0.10 * s3 + 0.35 * gustPattern;
    float latWaveY = 0.45 * c1 - 0.35 * c2 + 0.20 * s3 + 0.28 * gustPattern;
    float dLatWaveXDu = 0.65 * 10.0 * c1 + 0.25 * 16.0 * c2 + 0.10 * 22.0 * c3 + 0.35 * dPatternDu;
    float dLatWaveXDv = 0.65 * 1.5 * c1 + 0.25 * 0.8 * c2 + 0.10 * 12.0 * c3 + 0.35 * dPatternDv;
    float dLatWaveYDu = 0.45 * (-10.0 * s1) - 0.35 * (-16.0 * s2) + 0.20 * 22.0 * c3 + 0.28 * dPatternDu;
    float dLatWaveYDv = 0.45 * (-1.5 * s1) - 0.35 * (-0.8 * s2) + 0.20 * 12.0 * c3 + 0.28 * dPatternDv;

    float motionGain = clamp(0.30 + uAmbientAmp * 4.2 + uGustStrength * 0.22, 0.2, 1.2);
    float latScaleX = 0.06 * uPlaneAspect;
    float latScaleY = 0.05;
    float xOff = latScaleX * envelope * motionGain * latWaveX;
    float yOff = latScaleY * envelope * motionGain * latWaveY;
    float dxdu = latScaleX * motionGain * (dEnvelopeDu * latWaveX + envelope * dLatWaveXDu);
    float dxdv = latScaleX * motionGain * (dEnvelopeDv * latWaveX + envelope * dLatWaveXDv);
    float dydu = latScaleY * motionGain * (dEnvelopeDu * latWaveY + envelope * dLatWaveYDu);
    float dydv = latScaleY * motionGain * (dEnvelopeDv * latWaveY + envelope * dLatWaveYDv);

    vec3 p = vec3((u - 0.5) * uPlaneAspect + xOff, (v - 0.5) + yOff, z);
    vec3 dpdu = vec3(uPlaneAspect + dxdu, dydu, dhdu);
    vec3 dpdv = vec3(dxdv, 1.0 + dydv, dhdv);
    vec3 n = normalize(cross(dpdu, dpdv));
    vec3 tng = normalize(dpdu);

    float margin = 0.88;
    float k = (uCanvasAspect > uPlaneAspect ? 2.0 : (2.0 * uCanvasAspect / uPlaneAspect)) * margin;
    vec2 clip = vec2(p.x * k / uCanvasAspect, p.y * k);

    gl_Position = vec4(clip, z * 0.26, 1.0);
    vUV = aUV;
    vNormal = n;
    vPos = p;
    vTangent = tng;
}`,
      fragment: `#version 300 es
precision highp float;
in vec2 vUV;
in vec3 vNormal;
in vec3 vPos;
in vec3 vTangent;
uniform sampler2D uTex;
uniform vec2 uUvScale;
uniform vec2 uUvOffset;
uniform float uWeave;
uniform float uSheen;
uniform float uBrightness;
uniform float uShading;
out vec4 outColor;

void main() {
    vec2 uv = (vUV - 0.5) * uUvScale + 0.5 + uUvOffset;
    vec4 tex = texture(uTex, uv);

    float tx = sin(vUV.x * 1200.0);
    float ty = sin(vUV.y * 900.0);
    float weave = 0.5 + 0.5 * tx * ty;
    float fiber = mix(1.0, 0.90 + 0.10 * weave, uWeave);

    vec3 N = normalize(vNormal);
    vec3 L = normalize(vec3(-0.45, 0.55, 0.72));
    vec3 V = normalize(vec3(0.0, 0.0, 1.6) - vPos);
    vec3 H = normalize(L + V);

    float ndl = max(dot(N, L), 0.0);
    float ao = 1.0 - clamp((1.0 - N.z) * 0.32, 0.0, 0.32);

    float nh = max(dot(N, H), 0.0);
    float th = max(abs(dot(normalize(vTangent), H)), 0.0);
    float anis = mix(1.0, pow(th, 0.5), uSheen);
    float spec = pow(nh, mix(24.0, 70.0, uSheen)) * anis * uSheen;

    vec3 base = tex.rgb * fiber;
    float shade = mix(1.0, (0.20 + 0.80 * ndl) * ao, uShading);
    vec3 lit = (base * shade + vec3(spec)) * uBrightness;
    outColor = vec4(lit * tex.a, tex.a);
}`,
    }),
    []
  );

  useEffect(() => {
    paramsRef.current = {
      mode,
      windStrength,
      speed,
      weaveIntensity,
      sheen,
      brightness,
      shading,
    };
    planeAspectRef.current = shape === "Square" ? 1 : 1.5;
    const imgAsp = imgAspectRef.current || 1;
    const plAsp = planeAspectRef.current;
    if (imgAsp > plAsp) {
      uvScaleRef.current = [plAsp / imgAsp, 1];
    } else {
      uvScaleRef.current = [1, imgAsp / plAsp];
    }
    uvOffsetRef.current = [0, 0];
  }, [mode, windStrength, speed, weaveIntensity, sheen, brightness, shading, shape]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", {
      antialias: true,
      alpha: true,
      premultipliedAlpha: true,
    });
    if (!gl) return;

    const program = createProgram(gl, shaders.vertex, shaders.fragment);
    const grid = buildGrid(96, 64);
    const vao = gl.createVertexArray();
    const posBuf = gl.createBuffer();
    const uvBuf = gl.createBuffer();
    const idxBuf = gl.createBuffer();
    if (!vao || !posBuf || !uvBuf || !idxBuf) return;

    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, grid.vertices, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, grid.uvs, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, grid.indices, gl.STATIC_DRAW);
    gl.bindVertexArray(null);

    const tex = fillFallbackTexture(gl, null);
    glRef.current = gl;
    texRef.current = tex;

    let disposed = false;
    let rafId = 0;
    let isVisible = true;
    let ro: ResizeObserver | null = null;
    let io: IntersectionObserver | null = null;

    const targetGust = { current: 0 };
    const currGust = { current: 0 };
    const smoothCenter = { current: [0.5, 0.5] as [number, number] };
    const targetCenter = { current: [0.5, 0.5] as [number, number] };
    const targetVel = { current: [0, 0] as [number, number] };
    const smoothVel = { current: [0, 0] as [number, number] };
    const smoothAmp = {
      current: paramsRef.current.mode === "Still" ? 0.015 : 0.06,
    };
    const lastPointer = {
      current: null as { u: number; v: number; t: number } | null,
    };

    const uniforms = {
      uTime: gl.getUniformLocation(program, "uTime"),
      uCanvasAspect: gl.getUniformLocation(program, "uCanvasAspect"),
      uPlaneAspect: gl.getUniformLocation(program, "uPlaneAspect"),
      uAmbientAmp: gl.getUniformLocation(program, "uAmbientAmp"),
      uSpeed: gl.getUniformLocation(program, "uSpeed"),
      uGustCenter: gl.getUniformLocation(program, "uGustCenter"),
      uGustVelocity: gl.getUniformLocation(program, "uGustVelocity"),
      uGustStrength: gl.getUniformLocation(program, "uGustStrength"),
      uUvScale: gl.getUniformLocation(program, "uUvScale"),
      uUvOffset: gl.getUniformLocation(program, "uUvOffset"),
      uWeave: gl.getUniformLocation(program, "uWeave"),
      uSheen: gl.getUniformLocation(program, "uSheen"),
      uBrightness: gl.getUniformLocation(program, "uBrightness"),
      uShading: gl.getUniformLocation(program, "uShading"),
      uTex: gl.getUniformLocation(program, "uTex"),
    };

    const updateUV = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const canvasAsp = rect.width / Math.max(1, rect.height);
      const plAsp = planeAspectRef.current;
      let pw = rect.width;
      let ph = rect.height;
      if (canvasAsp > plAsp) {
        pw = rect.height * plAsp;
        ph = rect.height;
      } else {
        pw = rect.width;
        ph = rect.width / plAsp;
      }
      const ox = (rect.width - pw) * 0.5;
      const oy = (rect.height - ph) * 0.5;
      const u = Math.min(1, Math.max(0, (x - ox) / Math.max(1, pw)));
      const v = Math.min(1, Math.max(0, 1 - (y - oy) / Math.max(1, ph)));
      targetCenter.current = [u, v];
      const now = performance.now();
      if (lastPointer.current) {
        const dt = Math.max(0.001, (now - lastPointer.current.t) * 0.001);
        const vu = (u - lastPointer.current.u) / dt;
        const vv = (v - lastPointer.current.v) / dt;
        targetVel.current = [
          targetVel.current[0] * 0.7 + vu * 0.3,
          targetVel.current[1] * 0.7 + vv * 0.3,
        ];
      }
      lastPointer.current = { u, v, t: now };
    };

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== "touch") targetGust.current = 1;
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType !== "touch") {
        targetGust.current = 0;
        lastPointer.current = null;
      }
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "touch" || e.pointerType === "pen") {
        targetGust.current = 1;
        updateUV(e.clientX, e.clientY);
      }
    };
    const onMove = (e: PointerEvent) => {
      updateUV(e.clientX, e.clientY);
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType === "touch" || e.pointerType === "pen") {
        targetGust.current = 0;
        lastPointer.current = null;
      }
    };

    canvas.addEventListener("pointerenter", onEnter);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const startTime = performance.now();
    const render = (continuous: boolean) => {
      if (disposed) return;
      resize();
      const elapsed = (performance.now() - startTime) * 0.001;
      currGust.current += (targetGust.current - currGust.current) * 0.045;
      smoothCenter.current[0] +=
        (targetCenter.current[0] - smoothCenter.current[0]) * 0.1;
      smoothCenter.current[1] +=
        (targetCenter.current[1] - smoothCenter.current[1]) * 0.1;
      smoothVel.current[0] +=
        (targetVel.current[0] - smoothVel.current[0]) * 0.12;
      smoothVel.current[1] +=
        (targetVel.current[1] - smoothVel.current[1]) * 0.12;
      targetVel.current[0] *= 0.94;
      targetVel.current[1] *= 0.94;

      const targetAmp =
        (paramsRef.current.mode === "Still" ? 0.015 : 0.06) *
        Math.max(0, paramsRef.current.windStrength);
      smoothAmp.current += (targetAmp - smoothAmp.current) * 0.08;

      gl.enable(gl.DEPTH_TEST);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);

      const canvasAspect = canvas.width / Math.max(1, canvas.height);
      gl.uniform1i(uniforms.uTex, 0);
      gl.uniform1f(uniforms.uTime, elapsed);
      gl.uniform1f(uniforms.uCanvasAspect, canvasAspect);
      gl.uniform1f(uniforms.uPlaneAspect, planeAspectRef.current);
      gl.uniform1f(uniforms.uAmbientAmp, smoothAmp.current);
      gl.uniform1f(uniforms.uSpeed, Math.max(0, paramsRef.current.speed));
      gl.uniform2f(
        uniforms.uGustCenter,
        smoothCenter.current[0],
        smoothCenter.current[1]
      );
      gl.uniform2f(
        uniforms.uGustVelocity,
        smoothVel.current[0],
        smoothVel.current[1]
      );
      gl.uniform1f(
        uniforms.uGustStrength,
        currGust.current * Math.max(0, paramsRef.current.windStrength)
      );
      gl.uniform2f(
        uniforms.uUvScale,
        uvScaleRef.current[0],
        uvScaleRef.current[1]
      );
      gl.uniform2f(
        uniforms.uUvOffset,
        uvOffsetRef.current[0],
        uvOffsetRef.current[1]
      );
      gl.uniform1f(
        uniforms.uWeave,
        Math.min(1, Math.max(0, paramsRef.current.weaveIntensity))
      );
      gl.uniform1f(
        uniforms.uSheen,
        Math.min(1, Math.max(0, paramsRef.current.sheen))
      );
      gl.uniform1f(
        uniforms.uBrightness,
        Math.min(2, Math.max(0.5, paramsRef.current.brightness))
      );
      gl.uniform1f(
        uniforms.uShading,
        Math.min(1, Math.max(0, paramsRef.current.shading))
      );

      gl.drawElements(gl.TRIANGLES, grid.indices.length, gl.UNSIGNED_INT, 0);
      gl.bindVertexArray(null);

      rafId =
        continuous && isVisible
          ? window.requestAnimationFrame(() => render(true))
          : 0;
    };

    renderNowRef.current = () => render(false);

    io = new IntersectionObserver(
      ([entry]) => {
        const wasVisible = isVisible;
        isVisible = entry.isIntersecting;
        if (isVisible && !wasVisible && !rafId) {
          rafId = window.requestAnimationFrame(() => render(true));
        }
      },
      { rootMargin: "200px" }
    );
    io.observe(canvas);

    render(true);

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      io?.disconnect();
      canvas.removeEventListener("pointerenter", onEnter);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      if (tex) gl.deleteTexture(tex);
      gl.deleteBuffer(posBuf);
      gl.deleteBuffer(uvBuf);
      gl.deleteBuffer(idxBuf);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      glRef.current = null;
      texRef.current = null;
      renderNowRef.current = null;
      texGenerationRef.current += 1;
    };
  }, [shaders]);

  useEffect(() => {
    const gl = glRef.current;
    const tex = texRef.current;
    if (!gl || !tex) return;
    const gen = texGenerationRef.current + 1;
    texGenerationRef.current = gen;

    const applyAspect = () => {
      const imgAsp = imgAspectRef.current || 1;
      const plAsp = planeAspectRef.current;
      if (imgAsp > plAsp) {
        uvScaleRef.current = [plAsp / imgAsp, 1];
      } else {
        uvScaleRef.current = [1, imgAsp / plAsp];
      }
      uvOffsetRef.current = [0, 0];
    };

    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (texGenerationRef.current !== gen) return;
      imgAspectRef.current =
        img.naturalWidth > 0 && img.naturalHeight > 0
          ? img.naturalWidth / img.naturalHeight
          : 1;
      applyAspect();
      try {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          img
        );
      } catch {
        fillFallbackTexture(gl, tex);
      } finally {
        gl.bindTexture(gl.TEXTURE_2D, null);
      }
      renderNowRef.current?.();
    };
    img.onerror = () => {
      if (texGenerationRef.current !== gen) return;
      imgAspectRef.current = 1;
      applyAspect();
      fillFallbackTexture(gl, tex);
      renderNowRef.current?.();
    };
    img.src = imageSrc;
  }, [imageSrc]);

  const aspectRatio = shape === "Square" ? "1 / 1" : "3 / 2";
  const hasExplicitHeight =
    style?.height !== undefined && style?.height !== "auto";

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: hasExplicitHeight ? "100%" : "auto",
        minWidth: "48px",
        minHeight: "48px",
        aspectRatio,
        overflow: "hidden",
        background: "transparent",
        ...style,
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: "100%",
          height: "100%",
          display: "block",
          touchAction: "pan-y",
        }}
      />
    </div>
  );
}
