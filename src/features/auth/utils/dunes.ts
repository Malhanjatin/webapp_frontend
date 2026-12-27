/** The animated dunes on the auth panel, drawn with WebGL so there is no image to download. */
import { reducedMotion } from '@/shared/utils/motion'

const FRAME_MS = 1000 / 30
const MAX_PIXEL_RATIO = 2

/*
 * The scene is laid out on a 920 x 1200 canvas, y down, and scaled to cover the
 * panel. Outlines and colours are plain data below; they are smoothed into two
 * small textures once, and the shader does the lighting.
 */
const WIDTH = 920
type Point = readonly [x: number, y: number]

const OUTLINES: Record<'skyline' | 'slip' | 'crest' | 'ridge' | 'foot' | 'near', Point[][]> = {
  // Top edge against the sky. Two parts, because the summit is a sharp corner.
  skyline: [
    [[0, 388], [94, 357], [180, 328], [222, 317.5], [250, 316], [312, 321], [380, 325], [450, 325.5], [531, 321], [594, 315], [648, 310]],
    [[648, 310], [700, 329], [781, 358], [850, 379], [920, 396]],
  ],
  // Where the far dune's lit top turns into its dark side.
  slip: [[[0, 349.5], [294, 349.5], [350, 349.8], [425, 350.5], [475, 347.5], [531, 340], [594, 326], [648, 310], [920, 200]]],
  // Left edge of the front dune.
  crest: [[[0, 428.5], [62, 413.5], [125, 397.5], [187, 380.5], [250, 361.5], [294, 349.5], [920, 200]]],
  // The blue line running down to the right.
  ridge: [[[0, 230], [294, 349.5], [325, 362.5], [387, 384], [450, 404], [525, 427], [600, 453.5], [650, 472], [719, 496], [800, 524], [920, 565]]],
  // Lower edge of the front dune.
  foot: [[[0, 663], [62, 634], [112, 611], [156, 595], [206, 582], [262, 572.5], [312, 566.5], [375, 560], [437, 554.5], [500, 551.5], [562, 550], [620, 547], [920, 530]]],
  // Top edge of the nearest dune.
  near: [[[0, 755], [125, 765.5], [262, 779], [375, 791.5], [500, 807], [625, 824], [750, 842.5], [844, 857], [920, 869]]],
}

type Rgb = readonly [number, number, number]

/** Colours of the front dune: one row per position across, one column per depth from crest to foot. */
const FACE_X = [0, 100, 184, 266, 430, 594, 680]
const FACE_Y = [0, 0.1, 0.2, 0.3, 0.42, 0.5, 0.6, 0.7, 0.8, 0.9, 1]
const FACE: Rgb[][] = [
  [[95, 82, 105], [62, 52, 75], [43, 33, 57], [27, 21, 43], [20, 16, 38], [33, 30, 52], [57, 53, 75], [95, 86, 110], [146, 131, 150], [141, 128, 145], [133, 126, 148]],
  [[85, 73, 95], [60, 48, 70], [41, 30, 54], [27, 21, 43], [28, 25, 47], [36, 30, 53], [47, 39, 62], [60, 53, 77], [88, 80, 104], [150, 138, 156], [150, 142, 162]],
  [[75, 64, 86], [56, 46, 68], [38, 30, 53], [30, 23, 46], [27, 22, 44], [28, 23, 45], [31, 26, 48], [35, 29, 52], [41, 35, 58], [62, 55, 78], [117, 110, 128]],
  [[55, 46, 68], [38, 31, 54], [26, 20, 42], [23, 17, 39], [21, 16, 38], [21, 17, 39], [21, 18, 39], [23, 19, 41], [28, 24, 46], [43, 37, 60], [85, 80, 105]],
  [[6, 5, 24], [5, 4, 20], [4, 4, 18], [5, 3, 18], [5, 4, 20], [7, 6, 25], [10, 8, 29], [14, 11, 33], [21, 17, 41], [32, 28, 53], [58, 55, 83]],
  [[8, 7, 30], [8, 7, 28], [8, 7, 27], [10, 9, 29], [13, 11, 32], [16, 14, 36], [20, 17, 40], [25, 21, 45], [31, 27, 51], [42, 38, 62], [80, 77, 102]],
  [[22, 21, 45], [23, 22, 45], [24, 23, 46], [26, 25, 48], [28, 27, 50], [30, 29, 52], [33, 32, 55], [37, 36, 59], [44, 42, 66], [58, 56, 80], [90, 88, 112]],
]

/** Sky colour by height. */
const SKY_Y = [0, 60, 105, 155, 205, 230, 255, 280, 305, 330, 355, 380, 405]
const SKY: Rgb[] = [
  [16, 24, 58], [20, 30, 68], [25, 39, 84], [31, 50, 98], [42, 65, 116], [50, 77, 131], [61, 91, 148],
  [75, 106, 163], [93, 123, 176], [118, 145, 190], [153, 170, 204], [202, 203, 216], [233, 231, 220],
]

/** Colour of the nearest dune by distance below its edge. */
const NEAR_Y = [0, 25, 50, 75, 100, 150, 200, 260, 330, 445]
const NEAR: Rgb[] = [
  [96, 104, 151], [58, 70, 121], [36, 48, 101], [24, 35, 87], [17, 29, 76], [14, 22, 63], [12, 16, 53],
  [10, 13, 47], [8, 10, 41], [6, 7, 34],
]

/**
 * Reads a smooth curve through points, without overshooting them (monotone cubic).
 *
 * @param xs - Positions of the points, ascending.
 * @param ys - Their values.
 * @param x - Where to read the curve.
 * @returns The value there.
 */
function smooth(xs: number[], ys: number[], x: number): number {
  const last = xs.length - 1
  if (x <= xs[0]!) return ys[0]!
  if (x >= xs[last]!) return ys[last]!
  let i = 0
  while (x > xs[i + 1]!) i++
  const step = (k: number) => xs[k + 1]! - xs[k]!
  const rise = (k: number) => (ys[k + 1]! - ys[k]!) / step(k)
  const tangent = (k: number) => {
    if (k === 0) return rise(0)
    if (k === last) return rise(last - 1)
    const a = rise(k - 1)
    const b = rise(k)
    if (a * b <= 0) return 0
    const wa = 2 * step(k) + step(k - 1)
    const wb = step(k) + 2 * step(k - 1)
    return (wa + wb) / (wa / a + wb / b)
  }
  const h = step(i)
  const t = (x - xs[i]!) / h
  const u = 1 - t
  return (
    ys[i]! * (1 + 2 * t) * u * u +
    tangent(i) * h * t * u * u +
    ys[i + 1]! * t * t * (3 - 2 * t) -
    tangent(i + 1) * h * t * t * u
  )
}

/** One texel per unit across. Row 0: skyline, slip, crest, ridge. Row 1: foot, near. */
function bakeOutlines(): Float32Array {
  const data = new Float32Array(WIDTH * 2 * 4)
  Object.values(OUTLINES).forEach((parts, index) => {
    for (let x = 0; x < WIDTH; x++) {
      const part = parts.find((points) => x <= points[points.length - 1]![0]) ?? parts[parts.length - 1]!
      const y = smooth(part.map((p) => p[0]), part.map((p) => p[1]), x)
      data[(Math.floor(index / 4) * WIDTH + x) * 4 + (index % 4)] = y
    }
  })
  return data
}

const PAINT = 256

/** Rows 0-253: front dune. The last two rows hold the sky and the nearest dune. */
function bakePaint(): Float32Array {
  const data = new Float32Array(PAINT * PAINT * 4)
  const rows = PAINT - 2
  for (let channel = 0; channel < 3; channel++) {
    const pick = (colours: Rgb[]) => colours.map((colour) => colour[channel]! / 255)
    const columns = FACE.map(pick)
    for (let row = 0; row < rows; row++) {
      const across = columns.map((column) => smooth(FACE_Y, column, row / (rows - 1)))
      for (let i = 0; i < PAINT; i++) {
        data[(row * PAINT + i) * 4 + channel] = smooth(FACE_X, across, (i / (PAINT - 1)) * 680)
      }
    }
    for (let i = 0; i < PAINT; i++) {
      const at = i / (PAINT - 1)
      data[(rows * PAINT + i) * 4 + channel] = smooth(SKY_Y, pick(SKY), at * 405)
      data[((rows + 1) * PAINT + i) * 4 + channel] = smooth(NEAR_Y, pick(NEAR), at * 445)
    }
  }
  return data
}

const VERTEX = `#version 300 es
in vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`

const FRAGMENT = `#version 300 es
precision highp float;
precision highp sampler2D;

uniform vec2 uSize;
uniform float uTime;
uniform sampler2D uOutlines;
uniform sampler2D uPaint;
out vec4 outColor;

float hash(vec2 p) {
  vec3 q = fract(p.xyx * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

float fbm(vec2 p) {
  return 0.5 * noise(p) + 0.27 * noise(p * 2.1 + 9.2) + 0.15 * noise(p * 4.3 + 3.7) + 0.08 * noise(p * 8.7);
}

vec4 outlines(float x, int row) {
  float at = clamp(x, 0.0, 918.99);
  int i = int(at);
  return mix(texelFetch(uOutlines, ivec2(i, row), 0), texelFetch(uOutlines, ivec2(i + 1, row), 0), fract(at));
}

vec3 paint(float at, float row) {
  return texture(uPaint, vec2((clamp(at, 0.0, 1.0) * 255.0 + 0.5) / 256.0, (row + 0.5) / 256.0)).rgb;
}

float bump(float d, float w) { return exp(-d * d / (w * w)); }

float star(vec2 p, vec2 at, float size, float rate) {
  float twinkle = 0.6 + 0.4 * sin(uTime * rate + at.x);
  return bump(length(p - at), size) * twinkle;
}

// Wind ripples: long wavy lines, uneven in strength.
float ripples(vec2 p, float spacing) {
  float bend = fbm(p * vec2(0.008, 0.016)) * 42.0;
  float wave = sin((p.x * 0.42 + p.y + bend) * 6.2832 / spacing);
  return wave * (0.35 + 0.65 * noise(p * vec2(0.02, 0.045) + 4.0));
}

void main() {
  // Cover the panel. Wide banners keep the dune crests in view.
  float unit = max(uSize.x / 920.0, uSize.y / 1200.0);
  vec2 spare = vec2(920.0, 1200.0) - uSize / unit;
  vec2 p = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y) / unit + spare * vec2(0.5, 0.36);
  float aa = 0.75 / unit;

  vec4 a = outlines(p.x, 0), b = outlines(p.x, 1);
  float skyline = a.x, slip = a.y, crest = a.z, ridge = a.w, foot = b.x, near = b.y;
  float grain = noise(p * 1.7) - 0.5;
  float streak = fbm(vec2(p.x * 0.006, (p.y + p.x * 0.27) * 0.07)) - 0.5;
  float sweep = 0.88 + 0.12 * sin(uTime * 0.35 - p.x * 0.006);

  // Sky
  vec3 col = paint(p.y / 405.0, 254.0);
  col -= vec3(0.15, 0.13, 0.075) * exp(-max(p.x, 0.0) / 230.0) * bump(p.y - 262.0, 75.0);
  col += vec3(-0.012, 0.0, 0.022) * smoothstep(120.0, 260.0, p.y);
  float stars = star(p, vec2(318, 58), 1.1, 1.1) + star(p, vec2(715, 174), 1.3, 0.8)
    + star(p, vec2(893, 256), 1.3, 1.4) + 0.4 * star(p, vec2(143, 203), 1.1, 0.9)
    + 0.35 * star(p, vec2(725, 63), 1.1, 1.3) + 0.3 * star(p, vec2(402, 96), 1.0, 1.7);
  col += vec3(0.62, 0.7, 0.85) * stars;

  // Far dune, lit top
  float side = smoothstep(180.0, 430.0, p.x);
  float below = p.y - skyline;
  vec3 far = mix(vec3(0.325, 0.27, 0.36), vec3(0.19, 0.175, 0.265), side);
  far *= 1.0 + streak * 0.45;
  far += vec3(0.24, 0.23, 0.225) * exp(-max(crest - p.y, 0.0) / 13.0) * (1.0 - smoothstep(180.0, 310.0, p.x));
  float toSlip = max(slip - p.y, 0.0);
  float bright = smoothstep(390.0, 600.0, p.x);
  far += vec3(0.66, 0.64, 0.6) * bright * exp(-toSlip / mix(3.0, 12.0, bright)) * sweep;
  far += vec3(0.2, 0.19, 0.19) * smoothstep(470.0, 640.0, p.x);
  far += vec3(0.10, 0.10, 0.12) * exp(-max(below, 0.0) / 2.5);
  col = mix(col, far, smoothstep(-aa, aa, below));

  // Far dune, dark side
  float edge = p.x < 648.0 ? slip : skyline;
  float depth = p.y - edge;
  vec3 dark = mix(vec3(0.014, 0.014, 0.088), vec3(0.03, 0.055, 0.25), exp(-max(depth, 0.0) / 24.0));
  dark += vec3(0.02, 0.07, 0.38) * exp(-max(depth, 0.0) / 2.6) * smoothstep(640.0, 680.0, p.x);
  dark += vec3(0.0, 0.005, 0.03) * smoothstep(60.0, 190.0, depth);
  col = mix(col, dark, smoothstep(-aa, aa, depth) * smoothstep(293.0, 295.0, p.x));

  // Hollow beneath the ridge
  vec3 hollow = vec3(0.03, 0.046, 0.176);
  hollow = mix(hollow, vec3(0.024, 0.022, 0.112), bump(p.x - 860.0, 190.0) * bump(p.y - 600.0, 75.0));
  float violet = exp(-max(p.x - 40.0, 0.0) / 150.0) * smoothstep(-20.0, 95.0, p.y - foot);
  hollow += vec3(0.105, 0.075, 0.085) * violet;
  hollow += vec3(0.062, 0.045, 0.04) * exp(-max(near - p.y, 0.0) / 32.0) * smoothstep(380.0, 860.0, p.x);
  hollow += vec3(0.19, 0.27, 0.41) * exp(-max(p.y - foot - 2.0, 0.0) / 13.0) * bump(p.x - 275.0, 80.0) * sweep;
  float shaft = p.y - (580.0 + max(p.x - 290.0, 0.0) * 0.16);
  hollow += vec3(0.03, 0.095, 0.23) * bump(shaft, 15.0) * bump(p.x - 325.0, 95.0) * sweep;
  hollow *= 1.0 + 0.24 * ripples(p, 5.5) * smoothstep(330.0, 60.0, p.x) * smoothstep(near - 85.0, near - 20.0, p.y);
  float underRidge = smoothstep(-aa, aa, p.y - (p.x < 610.0 ? foot : ridge));
  col = mix(col, hollow, underRidge);

  // The blue line, brightest at both ends and with a slow gleam along it
  float along = p.x - 294.0;
  float normal = (p.y - ridge) * 0.945;
  float strength = 0.36 + 0.75 * bump(along - 20.0, 100.0) + 0.6 * bump(along - 420.0, 135.0);
  strength *= (1.0 - 0.45 * smoothstep(740.0, 920.0, p.x));
  strength *= 0.9 + 0.2 * sin(uTime * 0.5 - along * 0.011);
  vec3 blue = vec3(0.17, 0.31, 0.62) * exp(-abs(normal) / 2.0) + vec3(0.025, 0.07, 0.29) * exp(-abs(normal) / 12.0);
  // Only on the dark side: the lit top above it stays clean.
  col += blue * strength * smoothstep(0.0, 14.0, along) * smoothstep(-aa, aa, depth);

  // Front dune: rounded nose on the right, closed by two quarter ellipses
  float t = clamp((p.x - 636.0) / 41.0, 0.0, 1.0);
  float top = (p.x < 294.0 ? crest : ridge) + 38.0 * (1.0 - sqrt(1.0 - t * t));
  float t2 = clamp((p.x - 610.0) / 67.0, 0.0, 1.0);
  float bottom = p.x < 610.0 ? foot : mix(521.0, 547.6, sqrt(1.0 - t2 * t2));
  float inside = smoothstep(-aa, aa, p.y - top) * smoothstep(-aa, aa, bottom - p.y) * step(p.x, 677.0);
  float s = clamp((p.y - top) / max(bottom - top, 1.0), 0.0, 1.0);
  vec3 face = paint(p.x / 680.0, 0.5 + s * 252.0);
  float left = 1.0 - smoothstep(120.0, 330.0, p.x);
  face *= 1.0 + streak * mix(0.2, 0.5, left);
  // Soft fold that fades out towards the middle of the face
  float fold = p.y - mix(568.0, 524.0, clamp((p.x - 300.0) / 185.0, 0.0, 1.0));
  face += vec3(0.085, 0.078, 0.09) * exp(-max(fold, 0.0) / 15.0) * smoothstep(-5.0, 3.0, fold)
    * smoothstep(300.0, 360.0, p.x) * (1.0 - smoothstep(380.0, 495.0, p.x));
  float toFoot = bottom - p.y;
  float rim = 0.55 * bump(p.x - 160.0, 120.0) + 0.16 + 0.75 * smoothstep(490.0, 610.0, p.x);
  face += vec3(0.62, 0.61, 0.66) * rim * exp(-max(toFoot, 0.0) / 1.9) * sweep;
  face += vec3(0.17, 0.165, 0.19) * smoothstep(480.0, 620.0, p.x) * exp(-max(toFoot, 0.0) / 8.0);
  face += vec3(0.22, 0.22, 0.26) * smoothstep(655.0, 677.0, p.x) * exp(-(677.0 - p.x) / 4.0);
  face += vec3(0.30, 0.28, 0.29) * exp(-max(p.y - top, 0.0) / 2.2) * (1.0 - smoothstep(230.0, 300.0, p.x));
  col = mix(col, face, inside);

  // Nearest dune
  float d = p.y - near;
  vec3 front = paint(d / 445.0, 255.0);
  front += vec3(0.055, 0.04, 0.04) * exp(-max(d, 0.0) / 9.0) * (1.0 - smoothstep(100.0, 700.0, p.x));
  float ripple = ripples(p * vec2(1.7, 1.0) + vec2(uTime * 0.25, 0.0), 13.0);
  float fade = smoothstep(4.0, 45.0, d) * exp(-max(d, 0.0) / 210.0) * mix(1.0, 0.3, smoothstep(150.0, 700.0, p.x));
  front *= 1.0 + 0.085 * ripple * fade;
  col = mix(col, front, smoothstep(-aa, aa, d));

  // Sand grain on everything but the sky, then dither to stop banding
  col *= 1.0 + grain * 0.05 * smoothstep(-aa, aa, below);
  col += (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) / 200.0;
  outColor = vec4(max(col, 0.0), 1.0);
}
`

/** Compiles one shader. Returns null, with a console warning, if the GPU refuses it. */
function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader
  if (!gl.isContextLost()) console.warn('Dune shader failed to compile:', gl.getShaderInfoLog(shader))
  return null
}

/** Uploads numbers as a texture the shader can read. */
function addTexture(
  gl: WebGL2RenderingContext,
  slot: number,
  format: number,
  filter: number,
  width: number,
  height: number,
  data: Float32Array,
) {
  gl.activeTexture(gl.TEXTURE0 + slot)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D, 0, format, width, height, 0, gl.RGBA, gl.FLOAT, data)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
}

/** Returns a draw function, or null if the GPU can't run the scene. */
function createRenderer(gl: WebGL2RenderingContext): ((seconds: number) => void) | null {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX)
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
  const program = gl.createProgram()
  if (!vertex || !fragment || !program) return null
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  // One triangle large enough to cover the viewport.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, 'position')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

  addTexture(gl, 0, gl.RGBA32F, gl.NEAREST, WIDTH, 2, bakeOutlines())
  addTexture(gl, 1, gl.RGBA16F, gl.LINEAR, PAINT, PAINT, bakePaint())
  gl.uniform1i(gl.getUniformLocation(program, 'uOutlines'), 0)
  gl.uniform1i(gl.getUniformLocation(program, 'uPaint'), 1)

  const size = gl.getUniformLocation(program, 'uSize')
  const time = gl.getUniformLocation(program, 'uTime')
  return (seconds) => {
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
    gl.uniform2f(size, gl.drawingBufferWidth, gl.drawingBufferHeight)
    gl.uniform1f(time, seconds)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}

/**
 * Draws the dunes inside an element. Pauses in hidden tabs and stays still for reduced motion.
 *
 * @param host - Element to fill. Its CSS background shows when WebGL is missing.
 * @returns A function that stops and removes the scene.
 */
export function startDunes(host: HTMLElement): () => void {
  // A new canvas per start: StrictMode mounts twice, and a released context can't be reused.
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false })
  if (!gl) return () => {}

  let draw = createRenderer(gl)
  if (!draw) return () => {}
  host.append(canvas)

  let frame = 0
  let last = 0
  let seconds = 0

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick)
    const elapsed = now - last
    // Allow a little slack so 60Hz screens settle on every second frame.
    if (elapsed < FRAME_MS - 3) return
    last = now
    // Clamp so the scene continues where it was after a pause.
    seconds += Math.min(elapsed, 100) / 1000
    draw?.(seconds)
  }

  const update = () => {
    cancelAnimationFrame(frame)
    frame = 0
    if (!draw || document.hidden) return
    if (reducedMotion.matches) draw(seconds)
    else frame = requestAnimationFrame(tick)
  }

  const resize = new ResizeObserver(() => {
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
    canvas.width = Math.max(1, Math.round(host.clientWidth * ratio))
    canvas.height = Math.max(1, Math.round(host.clientHeight * ratio))
    // Resizing clears the canvas; redraw now to avoid a black flash.
    draw?.(seconds)
  })

  const onLost = (event: Event) => {
    event.preventDefault()
    draw = null
    canvas.hidden = true
    update()
  }
  const onRestored = () => {
    draw = createRenderer(gl)
    canvas.hidden = !draw
    update()
  }

  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', onRestored)
  document.addEventListener('visibilitychange', update)
  reducedMotion.addEventListener('change', update)
  resize.observe(host)
  update()

  return () => {
    cancelAnimationFrame(frame)
    resize.disconnect()
    document.removeEventListener('visibilitychange', update)
    reducedMotion.removeEventListener('change', update)
    canvas.removeEventListener('webglcontextlost', onLost)
    canvas.removeEventListener('webglcontextrestored', onRestored)
    canvas.remove()
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
