// The background black hole: light paths bent around the event horizon are traced in a WebGL shader,
// so the far side of the glowing disk shows up over and under the shadow like a real one.
(function () {
  const VERT = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }';
  const FRAG = `
  precision highp float;
  uniform vec2 res;
  uniform float time, shadow;

  float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x){
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  // gas streaks; the inside of the disk turns faster than the outside
  float streaks(float r, float phi, float t){
    float a = phi + t * 10.0 / pow(r, 1.5);
    vec3 q = vec3(cos(a) * 2.2, sin(a) * 2.2, r * 2.6);
    return noise(q) * 0.55 + noise(q * vec3(2.3, 2.3, 2.7)) * 0.3 + noise(q * vec3(4.7, 4.7, 6.1)) * 0.15;
  }

  void main(){
    // screen position in units of the shadow radius (the shadow is 2.6 horizon radii wide as seen from afar)
    vec2 uv = (gl_FragCoord.xy - 0.5 * res) / shadow;
    float tiltUp = 0.13; // how far above the disk we look from
    vec3 ro = vec3(0.0, sin(tiltUp), -cos(tiltUp)) * 30.0;
    vec3 fw = normalize(-ro), rt = normalize(cross(vec3(0,1,0), fw)), up = cross(fw, rt);
    vec3 d = normalize(fw + (rt * uv.x + up * uv.y) * 2.6 / 30.0);

    vec3 col = vec3(0.0);
    float alpha = 0.0;
    float b = dot(ro, d), c = dot(ro, ro) - 256.0, disc = b * b - c;
    if (disc > 0.0) {
      vec3 p = ro + d * max(0.0, -b - sqrt(disc));
      vec3 h = cross(p, d); float h2 = dot(h, h);
      float cycle = 14.0, t1 = mod(time, cycle), t2 = mod(time + cycle * 0.5, cycle), w = abs(t1 / cycle * 2.0 - 1.0);
      for (int i = 0; i < STEPS; i++) {
        float r2 = dot(p, p), r = sqrt(r2);
        if (r < 1.0) { alpha = 1.0; break; }              // swallowed: inside the event horizon
        if (r > 17.0 && dot(p, d) > 0.0) break;
        float dt = clamp(0.09 * (r - 0.8), 0.04, 1.2);
        vec3 prev = p;
        d += -1.5 * h2 * p / (r2 * r2 * r) * dt;          // gravity bends the light
        p += d * dt;
        if (prev.y * p.y < 0.0) {                         // the ray crossed the disk
          vec3 q = mix(prev, p, prev.y / (prev.y - p.y));
          float rq = length(q.xz);
          if (rq > 2.3 && rq < 11.0) {
            float phi = atan(q.z, q.x);
            float n = mix(streaks(rq, phi, t1), streaks(rq, phi, t2), w);
            float fade = smoothstep(2.3, 3.0, rq) * (1.0 - smoothstep(6.5, 11.0, rq));
            float heat = pow(3.0 / max(rq, 3.0), 1.5);
            vec3 tone = mix(vec3(0.55, 0.13, 0.03), vec3(1.0, 0.46, 0.14), smoothstep(0.05, 0.4, heat));
            tone = mix(tone, vec3(1.0, 0.9, 0.72), smoothstep(0.45, 1.0, heat));
            // the side of the disk coming towards us looks brighter
            vec3 orbit = normalize(vec3(-q.z, 0.0, q.x));
            float beam = pow(max(0.2, 1.0 - 0.55 * dot(orbit, normalize(d))), 2.0);
            float a = clamp(fade * (0.25 + 1.3 * n * n), 0.0, 1.0);
            col += (1.0 - alpha) * tone * a * (0.35 + 1.5 * heat) * beam * (0.35 + 1.3 * n);
            alpha += (1.0 - alpha) * a * 0.9;
            if (alpha > 0.98) break;
          }
        }
      }
    }
    // thin photon ring hugging the shadow, plus a soft warm glow
    float rr = length(uv);
    float ring = exp(-pow((rr - 1.015) * 38.0, 2.0));
    col += vec3(1.0, 0.82, 0.58) * ring * 0.75;
    col += vec3(0.75, 0.33, 0.12) * exp(-abs(rr - 1.0) * 3.2) * 0.14 * step(1.0, rr);
    col = col / (1.0 + col * 0.35);
    float edge = smoothstep(0.5, 0.36, abs(gl_FragCoord.x / res.x - 0.5)) * smoothstep(0.5, 0.38, abs(gl_FragCoord.y / res.y - 0.5));
    col *= edge;
    alpha = max(alpha * mix(1.0, edge, step(1.05, rr)), min(1.0, max(col.r, max(col.g, col.b))));
    gl_FragColor = vec4(min(col, vec3(alpha)), alpha);
  }`;

  const WIDE = 9.6, TALL = 5.6; // size of the picture, in shadow radii

  window.createBlackHole = function (small) {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false });
    if (!gl) return null;
    const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, `#define STEPS ${small ? 90 : 130}\n` + FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const res = gl.getUniformLocation(prog, 'res'), time = gl.getUniformLocation(prog, 'time'), shadow = gl.getUniformLocation(prog, 'shadow');
    // the picture is rendered small and scaled up, to stay smooth on phones
    canvas.width = small ? 460 : 820;
    canvas.height = Math.round(canvas.width * TALL / WIDE);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(res, canvas.width, canvas.height);
    gl.uniform1f(shadow, canvas.width / WIDE);
    let drawn = -1;
    return {
      // paint the hole onto a 2D canvas with its shadow (radius r) centred on x, y
      draw(ctx, x, y, r, t, tilt) {
        if (gl.isContextLost()) return false;
        if (drawn < 0 || Math.abs(t - drawn) >= 0.03) { gl.uniform1f(time, t); gl.drawArrays(gl.TRIANGLES, 0, 3); drawn = t; }
        ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
        ctx.drawImage(canvas, -r * WIDE / 2, -r * TALL / 2, r * WIDE, r * TALL);
        ctx.restore();
        return true;
      }
    };
  };
})();
