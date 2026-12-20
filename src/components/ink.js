// Shared point material: violet ink grains on white with a faint iridescent shimmer,
// a thin-film rainbow that drifts with angle, height and time, mixed in by `film`.
// mouse/push/aspect: the pointer scatters or gathers nearby grains (set from the page).
// RADIAL: hue follows distance from the centre instead of angle round the axis.
// CONE: points spin about the vertical (future and past opposite ways), fade toward
// the rims and with distance. MORPH: position blends with pB and pC by the weights w.
export const ink = (THREE, { size, cone = false, morph = false, jitter = 0.05, hue = 0.05, film = 0.22, bright = 0.78, alpha = 0.32, radial = false, pale = 0 }) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    defines: { ...(cone && { CONE: '' }), ...(morph && { MORPH: '' }), ...(radial && { RADIAL: '' }) },
    uniforms: {
      t: { value: 0 }, size: { value: size }, jitter: { value: jitter }, hue: { value: hue }, film: { value: film },
      bright: { value: bright }, alpha: { value: alpha }, pale: { value: pale },
      w: { value: new THREE.Vector3(1, 0, 0) },
      mouse: { value: new THREE.Vector2(9, 9) }, push: { value: 0 }, aspect: { value: 1 },
    },
    vertexShader: `
      uniform float t, size, jitter, hue, push, aspect; uniform vec3 w; uniform vec2 mouse;
      attribute float s; varying float a, h;
      #ifdef MORPH
      attribute vec3 pB, pC;
      #endif
      void main() {
        #ifdef MORPH
        vec3 p = position * w.x + pB * w.y + pC * w.z;
        #else
        vec3 p = position;
        #endif
        #ifdef CONE
        float r = t * (0.04 + 0.3 / (1.0 + abs(p.y))) * sign(p.y);
        p.xz = mat2(cos(r), -sin(r), sin(r), cos(r)) * p.xz;
        #endif
        p += jitter * vec3(sin(t * 1.3 + s * 40.0), sin(t * 1.1 + s * 70.0), cos(t * 1.7 + s * 90.0));
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        // The pointer induces a small electromagnetic-like field in the cloud:
        // alternating radial pulses with a tangential component create a soft,
        // circulating ripple rather than a simple mouse-following displacement.
        vec2 ndc = gl_Position.xy / gl_Position.w, off = (ndc - mouse) * vec2(aspect, 1.0);
        float dist = length(off) + 1e-4;
        vec2 radial = off / dist;
        vec2 tangent = vec2(-radial.y, radial.x);
        // Keep the cone silhouette stable: only interior grains respond, and
        // the force fades well before reaching the outer boundary.
        float inner = abs(p.y) * 0.62 - length(p.xz);
        float interior = smoothstep(0.10, 0.34, inner);
        float field = exp(-dist * dist / 0.055) * interior;
        float wave = sin(dist * 34.0 - t * 4.2);
        float polarity = sin(t * 2.0);
        float induced = push * field;
        vec2 displacement = radial * (induced * (0.72 + 0.28 * wave * polarity))
                          + tangent * (induced * (0.34 + 0.18 * cos(dist * 27.0 - t * 3.4)));
        ndc += displacement / vec2(aspect, 1.0);
        gl_Position.xy = ndc * gl_Position.w;
        gl_PointSize = size / -mv.z;
        a = 0.45 + 0.9 * fract(s * 7.31);
        #ifdef CONE
        a *= smoothstep(40.0, 18.0, -mv.z) * smoothstep(9.0, 5.0, abs(position.y));
        #endif
        #ifdef RADIAL
        // colour by distance from the centre, like thin-film rings: no seam anywhere
        h = hue * length(p) + 0.15 * p.y + 0.03 * t + 0.12 * s;
        #else
        h = hue * p.y + atan(p.z, p.x) / 6.2832 + 0.03 * t + 0.15 * s;
        #endif
      }`,
    fragmentShader: `
      uniform float film, bright, alpha, pale; varying float a, h;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        vec3 rainbow = 0.5 + 0.5 * cos(6.2832 * (h + vec3(0.0, 0.33, 0.67)));
        gl_FragColor = vec4(mix(mix(vec3(0.29, 0.243, 0.816), min(rainbow * bright, 1.0), film), vec3(0.98, 0.97, 1.0), pale), alpha * a * smoothstep(0.5, 0.1, d));
      }`,
  });
