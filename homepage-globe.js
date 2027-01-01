// Blue Marble by NASA's Scientific Visualization Studio. Regional imagery from NASA GIBS.
// The regional textures use the geographic bounds of their WMS GetMap requests.
const maps = ['earth', 'europe', 'alps', 'garda'];

const vertexSource = `
  attribute vec2 position;
  void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

const fragmentSource = `
  precision highp float;
  uniform vec2 size;
  uniform vec2 center;
  uniform float radius;
  uniform vec3 detail;
  uniform sampler2D earth;
  uniform sampler2D europe;
  uniform sampler2D alps;
  uniform sampler2D garda;

  vec3 layer(vec3 base, sampler2D map, vec2 coordinates, vec4 bounds, float strength) {
    vec2 uv = (coordinates - bounds.xy) / (bounds.zw - bounds.xy);
    vec2 edge = min(uv, 1.0 - uv);
    float feather = smoothstep(0.0, .13, min(edge.x, edge.y));
    vec3 image = texture2D(map, vec2(uv.x, 1.0 - uv.y)).rgb;
    float coverage = smoothstep(.015, .034, max(image.r, max(image.g, image.b)));
    return mix(base, image, feather * strength * coverage);
  }

  void main() {
    vec2 q = (gl_FragCoord.xy - size * .5) / radius;
    float distanceFromCenter = length(q);
    vec3 space = vec3(.022, .044, .058);
    if (distanceFromCenter >= 1.0) {
      float glow = exp(-(distanceFromCenter - 1.0) * 55.0);
      gl_FragColor = vec4(space + vec3(.13, .27, .38) * glow, 1.0);
      return;
    }

    float surface = sqrt(max(0.0, 1.0 - dot(q, q)));
    float north = q.y * cos(center.y) + surface * sin(center.y);
    float forward = surface * cos(center.y) - q.y * sin(center.y);
    float latitude = degrees(asin(clamp(north, -1.0, 1.0)));
    float longitude = mod(degrees(center.x + atan(q.x, forward)) + 180.0, 360.0) - 180.0;
    vec2 location = vec2(longitude, latitude);
    vec2 worldUV = vec2(longitude / 360.0 + .5, .5 - latitude / 180.0);
    vec3 color = texture2D(earth, worldUV).rgb;
    color += vec3(.008, .055, .087) * (1.0 - smoothstep(.06, .48, color.r + color.g));
    color = layer(color, europe, location, vec4(-8.0, 35.0, 30.0, 57.0), detail.x);
    color = layer(color, alps, location, vec4(5.0, 41.0, 17.0, 50.0), detail.y);
    color = layer(color, garda, location, vec4(9.95, 45.18, 11.43, 46.16), detail.z);

    float sunlight = dot(vec3(q, surface), normalize(vec3(-.41, .40, .82)));
    color *= mix(.53, 1.13, smoothstep(-.28, .96, sunlight));
    color += vec3(.16, .30, .37) * pow(1.0 - surface, 3.8) * (.44 + .40 * sunlight);
    gl_FragColor = vec4(color, 1.0);
  }
`;

const degrees = Math.PI / 180;
const ease = (start, end, value) => {
  const t = Math.min(1, Math.max(0, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
};

function compile(gl, kind, source) {
  const shader = gl.createShader(kind);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
}

export async function prepareGlobe(canvas) {
  const images = await Promise.all(maps.map(async (name) => {
    const image = new Image();
    image.src = '/imgs/Foto/flight-' + name + '.jpg';
    await image.decode();
    return image;
  }));
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false });
  if (!gl) return null;

  const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'position');
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(position);

  const textures = images.map((image, index) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + index);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(gl.getUniformLocation(program, maps[index]), index);
    return texture;
  });
  const size = gl.getUniformLocation(program, 'size');
  const center = gl.getUniformLocation(program, 'center');
  const radius = gl.getUniformLocation(program, 'radius');
  const detail = gl.getUniformLocation(program, 'detail');
  let frame;

  function draw(progress) {
    const cssWidth = canvas.clientWidth;
    const cssHeight = canvas.clientHeight;
    const dpi = Math.min(devicePixelRatio, 1.4, Math.sqrt(1500000 / Math.max(1, cssWidth * cssHeight)));
    const width = Math.max(1, Math.round(cssWidth * dpi));
    const height = Math.max(1, Math.round(cssHeight * dpi));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    const initialRadius = Math.min(width, height) * .35;
    const finalRadius = Math.max(width * 69, height * 83);
    const turn = ease(0, .47, progress);
    const approach = ease(.18, .88, progress);
    gl.uniform2f(size, width, height);
    gl.uniform2f(center, (-105 + 115.66 * turn) * degrees, (16 + 29.64 * turn) * degrees);
    gl.uniform1f(radius, initialRadius * Math.pow(finalRadius / initialRadius, approach));
    gl.uniform3f(detail, ease(.34, .57, progress), ease(.46, .71, progress), ease(.61, .83, progress));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  return {
    play(onArrival, onEnd) {
      const start = performance.now();
      let arrived = false;
      function step(now) {
        if (gl.isContextLost()) return onEnd();
        const progress = Math.min(1, (now - start) / 3450);
        draw(progress);
        if (!arrived && progress >= .79) {
          arrived = true;
          onArrival();
        }
        if (progress === 1) onEnd();
        else frame = requestAnimationFrame(step);
      }
      draw(0);
      frame = requestAnimationFrame(step);
    },
    dispose() {
      cancelAnimationFrame(frame);
      textures.forEach((texture) => gl.deleteTexture(texture));
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
