// Schwarzschild, G = c = M = 1. Trace a fan of rays only once. Each row
// gives inverse radius u at a fixed angle along rays of impact parameter b.
function rayTable(width, height) {
  const data = new Float32Array(width * height);
  const step = 2 * Math.PI / (height - 1);
  for (let i = 0; i < width; i++) {
    const b = 26 * (i + .5) / width;
    let u = 0, v = 1 / b;
    // Leapfrog integration of u'' = 3u² − u. End at escape or the horizon.
    for (let j = 1; j < height; j++) {
      u += step * v;
      if (u <= 0 || u >= .5) {
        if (u >= .5) for (; j < height; j++) data[j * width + i] = .5;
        break;
      }
      data[j * width + i] = u;
      v += step * u * (3 * u - 1);
    }
  }
  return data;
}

const fragment = `#version 300 es
precision highp float;
uniform sampler2D rays, grain;
uniform vec2 size;
uniform float time;
out vec4 color;
const float PI = 3.14159265;

float noise(vec2 p) { return textureLod(grain, p / 256., 0.).r - .5; }
mat2 turn(float a) { return mat2(cos(a), sin(a), -sin(a), cos(a)); }

// A steady temperature profile plus sheared streaks in the orbiting gas.
// The approaching (left) edge is blueshifted and brighter.
vec3 disk(float u, vec2 az, float impact, float blur) {
  if (u <= .046 || u >= 1./6.) return vec3(0);
  float r = 1./u;
  float edge = smoothstep(6., 7.1, r) * (1. - smoothstep(13., 21., r));
  float omega = pow(7.*u, 1.5);
  // Periodic eddies keep the fine structure from winding up indefinitely.
  vec2 orbit = turn(.30*time + .22*r + .85*sin(.32*time + 2.*omega)) * az;
  float broad = noise(orbit * 3. + vec2(.85*r,0.));
  float a = r + .28*broad + .055*noise(orbit*18.+r);
  float streams = noise(orbit * 5. + vec2(0.,3.4*a)) +
             .62*noise(orbit * 11. + vec2(0.,8.*a)) +
             .28*noise(orbit * 21. + vec2(0.,16.*a));
  float shift = sqrt(1. - 3.*u) / (1. + impact*u*sqrt(u));
  float light = 2.3 * edge * pow(7.*u, 2.35) * pow(shift, 3.4)
              * exp(.93*broad + streams*1.32*blur);
  return 1. - exp(-light * vec3(2.15, .85, .43));
}

// Sparse background, with a weak-field deflection outside the strong lens.
float sky(vec2 p, float b) {
  vec2 grid = p * (1. - 82./(b*b)) * 1.12;
  vec2 cell = floor(grid)+.5;
  vec2 star = vec2(noise(cell), noise(cell+67.))*.7;
  vec2 d = fract(grid)-.5-star;
  return smoothstep(.413,.5,noise(cell+129.)) * exp(-dot(d,d)*245.)
      * smoothstep(6.,11.,b);
}

void main() {
  vec2 screen = (gl_FragCoord.xy / size - .5) * vec2(576.,382.);
  vec2 p = turn(-.13) * screen / 13.;
  float b = max(.001,length(p));
  vec2 dir = p/b;
  // Intersections with the disk plane, viewed from about 8 degrees above it.
  float tilt = .145;
  float angle = atan(sin(tilt), -dir.y*cos(tilt));
  vec2 az = vec2(dir.x*sin(angle), cos(angle)*cos(tilt) - dir.y*sin(angle)*sin(tilt));
  float view = p.x*cos(tilt);
  vec3 light = vec3(0);
  float cover = 0.;
  for (int i=0; i<2; i++) {
    float phi = angle + float(i)*PI;
    float u = textureLod(rays, vec2(b/26., (.5 + 144.*phi/PI)/289.), 0.).r;
    vec3 layer = disk(u, az, view, i==0 ? 1. : .42);
    if (i==1) layer *= vec3(.75, .64, .5);
    light += layer * (1.-cover);
    cover += (1.-cover)*smoothstep(0., .36, layer.r);
    az = -az;
  }

  // Unresolved higher-order images near b = 3 sqrt(3), softened at pixel scale.
  float px = 382./size.y/13.;
  float d = abs(b - 5.196);
  float ring = exp(-d/max(.065,.6*px)) + .16*exp(-d*3.);
  float halo = exp(-.65*abs(p.y+1.))*exp(-.009*p.x*p.x);
  float front = smoothstep(3.,6.,b) * (1.-cover);
  light += vec3(1.,.43,.19) * (.22*halo + .65*ring) * (1.-.56*dir.x)*front;
  if (b>6. && cover<1.) light += vec3(.36,.41,.48)*sky(p,b)*(1.-cover);
  float fade = (1.-smoothstep(232.,286.,abs(screen.x))) *
               (1.-smoothstep(163.,190.,abs(screen.y)));
  float opacity = max(1.-smoothstep(6.,12.,b), smoothstep(0.,.7,light.r));
  color = min(vec4(light,max(opacity,max(light.r,light.b))),vec4(1.)) * fade;
}`;

function start(canvas, gl) {
  const program = gl.createProgram();
  function attach(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, `#version 300 es
    void main() {
      vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
      gl_Position = vec4(p, 0., 1.);
    }`);
  attach(gl.FRAGMENT_SHADER, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const uniform = name => gl.getUniformLocation(program, name);
  function upload(name, unit, w, h, format, type, data) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, format, w, h, 0, gl.RED, type, data);
    gl.uniform1i(uniform(name), unit);
  }
  upload('rays', 0, 2048, 289, gl.R16F, gl.FLOAT, rayTable(2048, 289));
  const noise = new Uint8Array(256 * 256);
  let seed = 404;
  for (let i=0; i<noise.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    noise[i] = seed >>> 24;
  }
  upload('grain', 1, 256, 256, gl.R8, gl.UNSIGNED_BYTE, noise);

  const time = uniform('time'), size = uniform('size');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let elapsed = 0, frame, last;
  function draw(now) {
    if (now - last >= 32 || !last) {
      if (last) elapsed += Math.min(.1, (now-last)/1000);
      last = now;
      gl.uniform1f(time, elapsed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if (!motion.matches && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    if (gl.isContextLost() || document.hidden) return;
    const ratio = Math.min(2, devicePixelRatio * 1.35);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(size, canvas.width, canvas.height);
    last = 0;
    draw(performance.now());
    canvas.parentElement.classList.add('ready');
  }
  const observer = new ResizeObserver(refresh);
  observer.observe(canvas);
  motion.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    cancelAnimationFrame(frame);
    observer.disconnect();
    motion.removeEventListener('change', refresh);
    document.removeEventListener('visibilitychange', refresh);
    canvas.parentElement.classList.remove('ready');
  }, {once: true});
}

const canvas = document.querySelector('.error-art canvas');
const gl = canvas.getContext('webgl2', {antialias: false, depth: false, powerPreference: 'low-power'});
if (gl) {
  const render = () => {
    try { start(canvas, gl); }
    catch (error) { console.warn('Using static 404 illustration:', error); }
  };
  canvas.addEventListener('webglcontextrestored', render);
  render();
}
