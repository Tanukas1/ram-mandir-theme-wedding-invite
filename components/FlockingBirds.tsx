"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface FlockingBirdsProps {
  birdCount?: number;
  birdSize?: number;
  maxSpeed?: number;
  cohesion?: number;
  bgColor?: string;
  birdColor?: string;
  wireframe?: boolean;
}

function extractAlpha(color: string): number {
  const m = color.match(/rgba?\([^,]+,[^,]+,[^,]+,\s*([\d.]+)\s*\)/);
  return m ? parseFloat(m[1]) : 1;
}

function createBirdGeometry(): THREE.BufferGeometry {
  const geom = new THREE.BufferGeometry();
  const vertices = new Float32Array([
    0, 0, -1.5, -3, 0, 0, 0, 0, 1.5, 0, 0, -1.5, 0, 0, 1.5, 0, 0.6, 0, 0, 0,
    -1.5, 3, 0, 0, 0, 0, 1.5,
  ]);
  geom.setAttribute("position", new THREE.BufferAttribute(vertices, 3));
  geom.computeVertexNormals();
  return geom;
}

export default function FlockingBirds({
  birdCount = 20,
  birdSize = 1,
  maxSpeed = 3,
  cohesion = 1.2,
  bgColor = "rgba(0, 0, 0, 0)",
  birdColor = "rgb(36, 0, 0)",
  wireframe = false,
}: FlockingBirdsProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const w = container.clientWidth || 400;
    const h = container.clientHeight || 400;
    const scene = new THREE.Scene();
    const alpha = extractAlpha(bgColor);
    const parsedBg = alpha > 0 ? new THREE.Color(bgColor) : null;
    scene.background = parsedBg;

    const camera = new THREE.PerspectiveCamera(60, w / h, 1, 3000);
    camera.position.z = 350;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(new THREE.Color(bgColor), alpha);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const boids = Array.from({ length: birdCount }, () => ({
      pos: new THREE.Vector3(
        (Math.random() - 0.5) * 350,
        (Math.random() - 0.5) * 350,
        (Math.random() - 0.5) * 350
      ),
      vel: new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2
      ),
      acc: new THREE.Vector3(),
      phase: Math.random() * Math.PI * 2,
    }));

    const baseGeom = createBirdGeometry();
    const group = new THREE.Group();
    scene.add(group);

    const meshes: THREE.Mesh[] = [];
    const basePos = baseGeom.attributes.position.array.slice() as Float32Array;
    for (let i = 0; i < birdCount; i++) {
      const g = baseGeom.clone();
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(birdColor),
        side: THREE.DoubleSide,
        wireframe,
      });
      const mesh = new THREE.Mesh(g, mat);
      group.add(mesh);
      meshes.push(mesh);
    }

    const target = new THREE.Vector3(0, 0, 0);
    const onMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      target.set(nx * 200, ny * 200, 0);
    };
    window.addEventListener("mousemove", onMouseMove);

    const coh = new THREE.Vector3();
    const sep = new THREE.Vector3();
    const ali = new THREE.Vector3();
    const diff = new THREE.Vector3();
    const steer = new THREE.Vector3();
    const tmp = new THREE.Vector3();
    const clock = new THREE.Clock();

    let rafId = 0;
    let active = false;

    const animate = () => {
      if (!active) return;
      const dt = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      for (let i = 0; i < birdCount; i++) {
        const b = boids[i];
        b.acc.set(0, 0, 0);
        coh.set(0, 0, 0);
        sep.set(0, 0, 0);
        ali.set(0, 0, 0);
        let neighbors = 0;

        for (let j = 0; j < birdCount; j++) {
          if (i === j) continue;
          const other = boids[j];
          const dSq = b.pos.distanceToSquared(other.pos);
          if (dSq < 6400) {
            coh.add(other.pos);
            ali.add(other.vel);
            neighbors++;
            if (dSq < 625 && dSq > 0) {
              diff
                .subVectors(b.pos, other.pos)
                .normalize()
                .divideScalar(Math.sqrt(dSq));
              sep.add(diff);
            }
          }
        }

        if (neighbors > 0) {
          coh
            .divideScalar(neighbors)
            .sub(b.pos)
            .normalize()
            .multiplyScalar(cohesion);
          b.acc.add(coh);
          ali.divideScalar(neighbors).normalize().multiplyScalar(0.5);
          b.acc.add(ali);
          sep.normalize().multiplyScalar(1.5);
          b.acc.add(sep);
        }

        steer.subVectors(target, b.pos);
        if (steer.lengthSq() > 0) {
          steer.normalize().multiplyScalar(cohesion * 0.8);
          b.acc.add(steer);
        }

        if (Math.abs(b.pos.x) > 220) b.acc.x -= Math.sign(b.pos.x) * 2;
        if (Math.abs(b.pos.y) > 220) b.acc.y -= Math.sign(b.pos.y) * 2;
        if (Math.abs(b.pos.z) > 220) b.acc.z -= Math.sign(b.pos.z) * 2;

        tmp.copy(b.acc).multiplyScalar(dt * 5);
        b.vel.add(tmp);

        if (b.vel.lengthSq() > maxSpeed * maxSpeed) {
          b.vel.normalize().multiplyScalar(maxSpeed);
        }

        tmp.copy(b.vel).multiplyScalar(dt * 40);
        b.pos.add(tmp);

        const mesh = meshes[i];
        mesh.position.copy(b.pos);
        tmp.addVectors(b.pos, b.vel);
        mesh.lookAt(tmp);
        mesh.scale.setScalar(birdSize);

        const spd = b.vel.length();
        const flap = Math.sin(elapsed * spd * 4 + b.phase) * 1.5;
        const posAttr = mesh.geometry.attributes.position as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        for (let k = 0; k < arr.length; k++) {
          arr[k] = basePos[k];
        }
        arr[4] = flap;
        arr[22] = flap;
        posAttr.needsUpdate = true;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        const wasActive = active;
        active = entry.isIntersecting;
        if (active && !wasActive) {
          clock.start();
          animate();
        } else if (!active && wasActive) {
          cancelAnimationFrame(rafId);
        }
      },
      { threshold: 0.1 }
    );
    io.observe(container);

    const ro = new ResizeObserver(() => {
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      if (cw !== 0 && ch !== 0) {
        camera.aspect = cw / ch;
        camera.updateProjectionMatrix();
        renderer.setSize(cw, ch);
      }
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("mousemove", onMouseMove);
      meshes.forEach((m) => {
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      });
      baseGeom.dispose();
      renderer.dispose();
      container.innerHTML = "";
    };
  }, [birdCount, birdSize, maxSpeed, cohesion, bgColor, birdColor, wireframe]);

  return (
    <div
      ref={containerRef}
      style={{
        width: "100%",
        height: "100%",
        minWidth: "200px",
        minHeight: "200px",
        overflow: "hidden",
        backgroundColor: bgColor,
      }}
    />
  );
}
