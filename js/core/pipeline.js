const QUAD_VERTICES = new Float32Array([
  // position    // texCoord
  -1, -1,         0, 0,
   1, -1,         1, 0,
  -1,  1,         0, 1,
   1,  1,         1, 1,
]);

const TIME_WRAP_PERIOD = 1000.0;

async function fetchShaderSource(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(
      `Failed to load shader "${url}" (HTTP ${response.status}). ` +
      `If you opened index.html directly from disk, this is likely why — ` +
      `serve the project locally instead (see README "Running it locally").`
    );
  }
  return response.text();
}

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    const kind = type === gl.VERTEX_SHADER ? 'vertex' : 'fragment';
    throw new Error(`${kind} shader failed to compile:\n${info}`);
  }
  return shader;
}

function createProgram(gl, vertexSource, fragmentSource) {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);

  const program = gl.createProgram();
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);

  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(`Shader program failed to link:\n${info}`);
  }

  return program;
}

function createFullscreenQuad(gl) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, QUAD_VERTICES, gl.STATIC_DRAW);

  const stride = 4 * Float32Array.BYTES_PER_ELEMENT;

  gl.enableVertexAttribArray(0); // a_position
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, stride, 0);

  gl.enableVertexAttribArray(1); // a_texCoord
  gl.vertexAttribPointer(1, 2, gl.FLOAT, false, stride, 2 * Float32Array.BYTES_PER_ELEMENT);

  gl.bindVertexArray(null);
  return vao;
}

function createFrameTexture(gl, width, height) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

function createFramebuffer(gl, texture) {
  const framebuffer = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);

  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
  if (status !== gl.FRAMEBUFFER_COMPLETE) {
    throw new Error(`Framebuffer incomplete (status 0x${status.toString(16)}).`);
  }

  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return framebuffer;
}

function setUniform(gl, program, name, value) {
  const location = gl.getUniformLocation(program, name);

  if (location === null) return;

  if (typeof value === 'number') {
    gl.uniform1f(location, value);
    return;
  }

  if (typeof value === 'boolean') {
    gl.uniform1i(location, value ? 1 : 0);
    return;
  }

  if (Array.isArray(value) || value instanceof Float32Array) {
    switch (value.length) {
      case 2: gl.uniform2f(location, value[0], value[1]); return;
      case 3: gl.uniform3f(location, value[0], value[1], value[2]); return;
      case 4: gl.uniform4f(location, value[0], value[1], value[2], value[3]); return;
      default:
        throw new Error(`setUniform: unsupported vector length ${value.length} for "${name}"`);
    }
  }

  throw new Error(`setUniform: unsupported uniform type for "${name}" (${typeof value})`);
}

export class Pipeline {
  constructor(canvas, state) {
    this.canvas = canvas;
    this.state = state;
    this.videoElement = null;
    this.animationFrameId = null;
    this.onError = null;

    const gl = canvas.getContext('webgl2');
    if (!gl) {
      throw new Error(
        'WebGL2 is not available in this browser. Palimpsest needs WebGL2 — ' +
        'try a recent Chrome, Edge, Firefox, or Safari.'
      );
    }

    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    
    this.gl = gl;

    this.vertexSource = null;
    this.passthroughProgram = null;
    this.quadVAO = null;
    this.videoTexture = null;
    this.buffers = null;
    this.startTime = null;   
    this.elapsedTime = 0;
  }

  async init() {
    const gl = this.gl;

    const [vertexSource, fragmentSource] = await Promise.all([
      fetchShaderSource('shaders/passthrough.vert'),
      fetchShaderSource('shaders/passthrough.frag'),
    ]);
    this.vertexSource = vertexSource;

    this.passthroughProgram = createProgram(gl, vertexSource, fragmentSource);
    this.quadVAO = createFullscreenQuad(gl);

    this.videoTexture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.videoTexture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  createEffectProgram(fragmentSource) {
    return createProgram(this.gl, this.vertexSource, fragmentSource);
  }

  setVideoElement(videoElement) {
    this.videoElement = videoElement;
  }

  setupBuffers(width, height) {
    const gl = this.gl;

    if (this.buffers) {
      this.disposeBuffers();
    }

    this.canvas.width = width;
    this.canvas.height = height;

    const textureA = createFrameTexture(gl, width, height);
    const textureB = createFrameTexture(gl, width, height);

    this.buffers = {
      a: { texture: textureA, framebuffer: createFramebuffer(gl, textureA) },
      b: { texture: textureB, framebuffer: createFramebuffer(gl, textureB) },
    };
  }

  disposeBuffers() {
    const gl = this.gl;
    gl.deleteTexture(this.buffers.a.texture);
    gl.deleteFramebuffer(this.buffers.a.framebuffer);
    gl.deleteTexture(this.buffers.b.texture);
    gl.deleteFramebuffer(this.buffers.b.framebuffer);
    this.buffers = null;
  }

  runPass(program, sourceTexture, targetFramebuffer, width, height, uniforms = {}) {
    const gl = this.gl;

    gl.bindFramebuffer(gl.FRAMEBUFFER, targetFramebuffer);
    gl.viewport(0, 0, width, height);

    gl.useProgram(program);
    gl.bindVertexArray(this.quadVAO);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, sourceTexture);
    gl.uniform1i(gl.getUniformLocation(program, 'u_source'), 0);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, sourceTexture);

    gl.uniform1i(gl.getUniformLocation(program, 'u_source'), 0);

    const timeLocation = gl.getUniformLocation(program, 'u_time');
    if (timeLocation !== null) {
      gl.uniform1f(timeLocation, this.elapsedTime);
    }

    for (const [name, value] of Object.entries(uniforms)) {
      setUniform(gl, program, name, value);
    }

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }


  renderFrame() {
    const gl = this.gl;
    const video = this.videoElement;

    if (!video || video.readyState < video.HAVE_CURRENT_DATA || !this.buffers) {
      return;
    }

    const width = this.canvas.width;
    const height = this.canvas.height;

    this.elapsedTime = ((performance.now() - this.startTime) / 1000) % TIME_WRAP_PERIOD;

    // Step 1 — upload the current video frame.
    gl.bindTexture(gl.TEXTURE_2D, this.videoTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);

    // Step 2 — walk the effect chain. Empty in Phase 0, so this loop body
    // never runs yet — but the wiring is real and load-bearing: Phase 1's
    // brightness effect pushes { program, uniforms } here and this method
    // does not change.
    let currentTexture = this.videoTexture;
    let ping = this.buffers.a;
    let pong = this.buffers.b;

    for (const effect of this.state.effects) {
      if (!effect.enabled) continue;
      this.runPass(effect.program, currentTexture, ping.framebuffer, width, height, effect.uniforms);
      currentTexture = ping.texture;
      [ping, pong] = [pong, ping];
    }

    // Step 3 — blit whatever we ended on to the visible canvas.
    this.runPass(this.passthroughProgram, currentTexture, null, width, height);
  }

  start() {
    if (this.startTime === null) {
      this.startTime = performance.now();
    }
    if (this.animationFrameId !== null) return;
    const loop = () => {
      try {
        this.renderFrame();
      } catch (error) {
        this.stop();
        this.onError?.(error);
        return;
      }
      this.animationFrameId = requestAnimationFrame(loop);
    };
    this.animationFrameId = requestAnimationFrame(loop);
  }

  stop() {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }
}
