export interface TiltSample { beta: number; gamma: number }
export interface ParallaxVector { x: number; y: number }

const clamp = (value: number) => Math.max(-1, Math.min(1, value));
const angularDelta = (value: number, baseline: number) =>
  ((value - baseline + 540) % 360) - 180;

/** Calibrate against the user's natural holding position, not an assumed 45 degrees. */
export function projectDeviceTilt(
  sample: TiltSample,
  baseline: TiltSample,
  screenAngle: number,
  range = 32
): ParallaxVector {
  const x = angularDelta(sample.gamma, baseline.gamma);
  const y = angularDelta(sample.beta, baseline.beta);
  const radians = (Number.isFinite(screenAngle) ? screenAngle : 0) * Math.PI / 180;
  const cos = Math.cos(radians), sin = Math.sin(radians);
  const normalize = (value: number) => {
    // Small hand/sensor noise does not make otherwise stationary stars tremble.
    const deadZone = 1.5;
    return Math.abs(value) <= deadZone ? 0 : clamp(Math.sign(value) * (Math.abs(value) - deadZone) / Math.max(1, range - deadZone));
  };
  return {x: normalize(x * cos + y * sin), y: normalize(-x * sin + y * cos)};
}

/** Identical perceived smoothing at 60Hz and 120Hz. */
export function parallaxBlend(current: number, target: number, frameStep: number) {
  return current + (target - current) * (1 - Math.pow(0.90, Math.max(0, frameStep)));
}
