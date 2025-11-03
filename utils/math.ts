import * as THREE from "three";

export type Vec3 = [number, number, number];

export function degToRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function latLongToVector3(
  latitude: number,
  longitude: number,
  radius = 1
): Vec3 {
  const lat = degToRad(latitude);
  const lon = degToRad(longitude);

  const x = radius * Math.cos(lat) * Math.cos(lon);
  const y = radius * Math.sin(lat);
  const z = radius * Math.cos(lat) * Math.sin(lon);

  return [x, y, z];
}

export function jitterVector(vec: Vec3, amount = 0.04): Vec3 {
  return [
    vec[0] + (Math.random() - 0.5) * amount,
    vec[1] + (Math.random() - 0.5) * amount,
    vec[2] + (Math.random() - 0.5) * amount,
  ];
}

export function normalizeVector(vec: Vec3, radius = 1): Vec3 {
  const v = new THREE.Vector3(...vec).normalize().multiplyScalar(radius);
  return [v.x, v.y, v.z];
}

export function distance3D(a: Vec3, b: Vec3): number {
  const dx = a[0] - b[0];
  const dy = a[1] - b[1];
  const dz = a[2] - b[2];
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
