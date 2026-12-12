import type { Maps, View } from "./sky";

const fragment = `
precision highp float;
uniform sampler2D stars, gas;
uniform vec2 size, centre;
uniform float radius, angle, tilt, phase, zoom, pan;

float plasma(float r,float u){
  vec2 uv=vec2(u+phase*.026/(.7+r*.23)+r*.038, r*.165);
  vec3 n=texture2D(gas,uv).rgb;
  return .14+2.7*n.r*n.r+.45*n.g+.23*n.b;
}

void main(){
  vec2 point=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)-centre;
  vec2 p=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*point/radius;
  float d=length(p);
  // Radial deflection compresses background light towards the critical curve.
  vec2 uv=(point*(1.-1.52/max(.9,d*d)) + centre-size*.5);
  uv=uv*vec2(.5,1.)/max(size.x*.5,size.y)/zoom+vec2(.5+pan,.5);
  vec3 sky=texture2D(stars,uv).rgb*smoothstep(.995,1.016,d);
  float x=p.x,y=p.y;
  float a=abs(x);
  float bend=exp(-.54*x*x-.068*x*x*x*x);
  float edge=d-1.;
  float beaming=1.-.54*x/max(1.,d);
  float rim=exp(-abs(edge)*175.)*1.7+.43*exp(-abs(edge)*24.);
  // Upper and inverted images of the far side, with a compressed lower arc.
  float upper=1.-smoothstep(-.12,.12,y);
  float scale=tilt*mix(.44,1.,upper);
  float h=(abs(y)-bend*mix(.99,1.,upper))/scale;
  float r=length(vec2(x,h));
  float u=atan(h,x)/6.2831853;
  float back=smoothstep(-.2,.32,h)*smoothstep(1.32,1.61,r)*exp(-.74*max(0.,r-1.6))
      *plasma(r,u)*smoothstep(.97,1.035,d)*mix(.62,1.47,upper);
  float frontR=length(vec2(x,(y-.055)/tilt));
  float front=smoothstep(1.37,1.58,frontR)*exp(-.73*max(0.,frontR-1.55))*
      smoothstep(-.01,.12,y)*plasma(frontR,atan(y-.055,x*tilt)/6.2831853);
  float band=exp(-abs(y-.05)*4.4)*smoothstep(.65,1.8,a)*exp(-.62*max(0.,a-2.));
  float bloom=.36*exp(-abs(edge)*3.2)+.36*band+.18*exp(-abs(y)*1.35-max(a-2.,0.)*.45);
  float light=(back+front+band*.76)*beaming+rim+bloom*beaming*smoothstep(.68,1.12,d);
  vec3 colour=1.-exp(-vec3(1.18,.52,.19)*light);
  colour+=vec3(.05,.21,.38)*smoothstep(.9,4.,light);
  gl_FragColor=vec4(sky*1.27+colour,1.);
}`;

export function lens(canvas: HTMLCanvasElement, maps: Maps) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  const buffer = gl.createBuffer();
  const textures: WebGLTexture[] = [];
  function dispose() {
    for (const texture of textures) gl?.deleteTexture(texture);
    gl?.deleteBuffer(buffer);
    gl?.deleteProgram(program);
  }
  try {
    for (const [index, code] of [
      "attribute vec2 p; void main(){gl_Position=vec4(p,0.,1.);}",
      fragment,
    ].entries()) {
      const shader = gl.createShader(
        index ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER,
      );
      if (!shader) throw Error();
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS) || !buffer)
      throw Error();
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const p = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    for (const [index, map] of [maps.sky, maps.gas].entries()) {
      const texture = gl.createTexture();
      if (!texture) throw Error();
      textures.push(texture);
      gl.activeTexture(gl.TEXTURE0 + index);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, map);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.uniform1i(
        gl.getUniformLocation(program, index ? "gas" : "stars"),
        index,
      );
    }
    if (gl.getError() !== gl.NO_ERROR) throw Error();
    const names = ["radius", "angle", "tilt", "phase", "zoom", "pan"] as const;
    const uniforms = names.map((name) => gl.getUniformLocation(program, name));
    const size = gl.getUniformLocation(program, "size"),
      centre = gl.getUniformLocation(program, "centre");
    return {
      dispose,
      draw(view: View) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(size, canvas.width, canvas.height);
        gl.uniform2f(centre, view.x, view.y);
        names.forEach((key, i) => gl.uniform1f(uniforms[i], view[key]));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
    };
  } catch {
    dispose();
    return;
  }
}

// Canvas draws the same three images as a stack of luminous orbital paths.
export function paint(ctx: CanvasRenderingContext2D, maps: Maps, v: View) {
  const { width, height } = ctx.canvas;
  const { x, y, radius, tilt } = v;
  ctx.fillStyle = "#020408";
  ctx.fillRect(0, 0, width, height);
  const span = Math.max(width * 0.5, height) * v.zoom;
  const dx = width / 2 - span - 2 * span * v.pan,
    dy = height / 2 - span / 2;
  for (const i of [-1, 0, 1])
    ctx.drawImage(maps.sky, dx + i * span * 2, dy, span * 2, span);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(v.angle);
  ctx.scale(radius, radius);
  ctx.globalCompositeOperation = "lighter";
  const halo = ctx.createRadialGradient(0, 0, 0.99, 0, 0, 2.4);
  halo.addColorStop(0, "#ff893b94");
  halo.addColorStop(0.28, "#d6551c35");
  halo.addColorStop(1, "#a2481200");
  ctx.fillStyle = halo;
  ctx.fillRect(-3, -3, 6, 6);
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#050305";
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = "lighter";
  for (const [line, opacity] of [
    [0.14, 0.12],
    [0.047, 0.28],
    [0.014, 1],
  ]) {
    ctx.globalAlpha = opacity;
    ctx.lineWidth = line;
    ctx.strokeStyle = "#ff9e5a";
    ctx.stroke();
  }
  const light = ctx.createLinearGradient(-5, 0, 5, 0);
  for (const [i, c] of [
    "#902606",
    "#ff9142",
    "#ff7022",
    "#e4571d",
    "#742506",
    "#481603",
  ].entries())
    light.addColorStop(i / 5, c);
  ctx.strokeStyle = light;
  for (let i = 0; i < 310; i++) {
    const r = 1.5 + i * 0.014;
    const glow = i % 7 === 0;
    ctx.lineWidth = glow ? 0.19 : 0.006 + 0.004 * Math.sin(i * 83) ** 2;
    for (let layer = 0; layer < 3; layer++) {
      ctx.globalAlpha =
        (glow ? 0.074 : 0.72) *
        Math.exp(-(r - 1.5) * 0.71) *
        (layer === 2 ? 0.36 : 1) *
        (0.58 + 0.35 * Math.sin(i * 21 + v.phase * 0.6));
      ctx.beginPath();
      for (let j = 0; j <= 96; j++) {
        const t = (j * Math.PI) / 96;
        const px = r * Math.cos(t),
          b = Math.exp(-0.54 * px * px - 0.068 * px ** 4);
        const h =
          r * tilt * Math.sin(t) + 0.008 * Math.sin(i + j * 0.6 - v.phase);
        const side = Math.min(1, Math.sin(t) * 4);
        ctx.lineTo(
          px,
          layer === 0
            ? -(b * side + h)
            : layer === 1
              ? 0.055 * side + h
              : b * side + 0.44 * h,
        );
      }
      ctx.stroke();
    }
  }
  ctx.restore();
}
