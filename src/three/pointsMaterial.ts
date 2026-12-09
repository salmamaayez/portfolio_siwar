import * as THREE from 'three'

/** Soft, glowing, twinkling round points. Additive blending. */
export function createGlowPointsMaterial(size = 38) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uSize: { value: size },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      uOpacity: { value: 1 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uSize;
      uniform float uPixelRatio;
      attribute float aScale;
      attribute vec3 aColor;
      varying vec3 vColor;
      varying float vTw;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        float tw = 0.55 + 0.45 * sin(uTime * 1.3 + aScale * 57.0);
        gl_PointSize = uSize * aScale * uPixelRatio * (1.0 / -mv.z) * (0.75 + 0.25 * tw);
        vColor = aColor;
        vTw = tw;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      varying vec3 vColor;
      varying float vTw;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        a = pow(a, 1.7);
        gl_FragColor = vec4(vColor, a * (0.45 + 0.55 * vTw) * uOpacity);
      }
    `,
  })
}

export const PALETTE = ['#F5B8D0', '#D98EAF', '#C7B6F2', '#A78BFA', '#7553B8', '#FFF9FC'].map(
  (c) => new THREE.Color(c),
)
