// Sweep a circular section around a trefoil. The two parameters are angles
// along the curve and around the tube, so the mesh needs only a UV grid.
const vertex = `
attribute vec2 uv;
uniform vec3 angle;
uniform float aspect;
varying vec3 normal, position, center;
varying vec2 coord;
mat2 turn(float a) {
  return mat2(cos(a), sin(a), -sin(a), cos(a));
}
vec3 curve(float u) {
  return vec3(sin(u)+2.*sin(2.*u), cos(u)-2.*cos(2.*u), -1.20*sin(3.*u));
}
vec3 rotate(vec3 v) {
  v.xy = turn(angle.z)*v.xy;
  v.yz = turn(angle.x)*v.yz;
  v.xz = turn(angle.y)*v.xz;
  return v;
}
void main() {
  float u=uv.x;
  vec3 axis=normalize(curve(u+.001)-curve(u-.001));
  vec3 side=normalize(cross(axis,vec3(0,0,1)));
  normal=rotate(side*cos(uv.y)+cross(side,axis)*sin(uv.y));
  center=rotate(curve(u));
  position=center+normal*(.855+.065*cos(3.*u));
  coord=uv;
  float scale=min(1./4.19, aspect/5.1);
  gl_Position=vec4(position.xy*vec2(1.19,1.)*scale/vec2(aspect,1.),-position.z*.12,1.);
}`;

const fragment = `
precision highp float;
varying vec3 normal,position,center;
varying vec2 coord;
uniform float time;
float band(float x,float width) {return exp(-x*x/(width*width));}
void main() {
  vec3 n=normalize(normal);
  vec3 v=normalize(vec3(0.,0.,18.)-position);
  vec3 r=reflect(-v,n);
  float facing=clamp(dot(n,v),0.,1.);
  float rim=pow(1.-facing,2.);
  float sweep=.5+.5*sin(1.9*coord.x+1.4*coord.y+time*.23);
  float hue=smoothstep(-.84,.84,.35*position.x-.18*position.y+.5*r.x+.32*r.z+.22*sin(time*.41));
  vec3 blue=vec3(.08,.24,1.);
  vec3 purple=vec3(.61,.14,1.);
  vec3 aqua=vec3(.08,.97,1.);
  vec3 pigment=mix(blue,purple,hue);
  vec3 light=mix(aqua,vec3(1.,.48,1.),hue);
  // Broad colored softboxes, reflected strip lights and a bright grazing edge.
  float y=r.y+.26*r.x+.14*sin(4.*r.x+coord.x+time*.22);
  float h=r.x-.48*r.z+.13*sin(4.*r.y);
  vec3 col=vec3(.017,.018,.075)+pigment*(.18+.42*sweep);
  col*=.32+.68*smoothstep(-.7,.55,n.y+.45*n.x);
  col+=pigment*(.66*band(y+.52,.26)+.36*band(h-.67,.23));
  col+=light*(.83*band(y-.58,.26)+.55*band(h+.78,.18));
  col+=blue*.68*band(y+.89,.08);
  col+=mix(light,vec3(1.),.67)*(.8*band(y-.69,.065)+.86*band(h+.83,.043)+.68*band(y+.35,.033));
  col+=light*(.48*band(h-.43,.041)+.8*band(y+.26,.013));
  col+=vec3(.96,.96,1.)*(.67*band(y-.45,.019)+.82*band(h-.83,.031));
  col+=light*rim*1.75+vec3(.28,.29,.48)*pow(rim,4.);
  col*=.48+.52*smoothstep(-1.5,.74,position.z);
  col+=.035*sin(coord.y*124.+coord.x*10.)*pigment;
  gl_FragColor=vec4(max(col,vec3(0.)) * .85,1.);
}`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
    throw Error(gl.getShaderInfoLog(shader));
  return shader;
}

export function sculpture(canvas) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = compile(gl, type, source);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const rows = 240,
    columns = 84,
    points = [],
    indices = [];
  for (let i = 0; i <= rows; i++) {
    for (let j = 0; j <= columns; j++) {
      points.push((i / rows) * Math.PI * 2, (j / columns) * Math.PI * 2);
      if (i < rows && j < columns) {
        const k = i * (columns + 1) + j,
          next = k + columns + 1;
        indices.push(k, k + 1, next, next, k + 1, next + 1);
      }
    }
  }
  function upload(target, data) {
    const buffer = gl.createBuffer();
    gl.bindBuffer(target, buffer);
    gl.bufferData(target, data, gl.STATIC_DRAW);
    return buffer;
  }
  const vertices = upload(gl.ARRAY_BUFFER, new Float32Array(points));
  const faces = upload(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices));
  const uv = gl.getAttribLocation(program, "uv");
  gl.enableVertexAttribArray(uv);
  gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.DEPTH_TEST);
  const angle = gl.getUniformLocation(program, "angle"),
    aspect = gl.getUniformLocation(program, "aspect"),
    time = gl.getUniformLocation(program, "time");
  return {
    resize() {
      const ratio = Math.min(window.devicePixelRatio, 2);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(aspect, canvas.width / Math.max(1, canvas.height));
    },
    draw(t, x, y) {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(time, t);
      gl.uniform3f(
        angle,
        -0.48 + 0.16 * Math.sin(t * 0.51) + y,
        0.14 * Math.sin(t * 0.63) + x,
        0.36 + 0.19 * Math.sin(t * 0.32),
      );
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    },
    dispose() {
      gl.deleteBuffer(vertices);
      gl.deleteBuffer(faces);
      gl.deleteProgram(program);
    },
  };
}
