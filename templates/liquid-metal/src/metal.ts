// Orthographic camera. Cut two circular seats into a polished spherical shell.
const surface = `#version 300 es
precision highp float;
uniform float angle, time, size;
uniform vec2 lamp;
uniform vec3 leftMetal, rightMetal;
out vec4 colour;

float band(float x,float a,float b,float blur) {
 return smoothstep(a-blur,a+blur,x)*(1.-smoothstep(b-blur,b+blur,x));
}

// A procedural reflection map of the studio, with softboxes and black flags.
vec3 studio(vec3 r) {
 float x=r.x, y=r.y, z=r.z;
 float h=y+.075*x-.07*z;
 float v=mix(.12,.93,smoothstep(-.1,.96,h));
 v=mix(v, .98+.29*h, smoothstep(.0,.07,-h));
 v*=1.-.91*band(h,-.74,-.38,.13)*smoothstep(-.7,.7,x);
 v*=1.-.89*band(h,.14,.33,.08)*smoothstep(.0,.8,-x);
 float wall=x+.28*z-.12*y;
 v*=1.-.97*band(wall,.43,.84,.055)*band(z,-.87,.48,.06);
 v*=1.-.86*band(wall,-.93,-.71,.05)*band(y,-.71,.72,.07);
 v+=.98*band(wall,-.61,.06,.045)*band(y,.34,.89,.045)*smoothstep(-.1,.4,z);
 v+=.88*band(wall,.09,.19,.024)*band(y,.34,.89,.045)*smoothstep(-.1,.4,z);
 v+=.94*band(h,.46,.55,.02)*smoothstep(.4,.6,-z);
 v+=.86*band(wall,.66,.71,.018)*band(y,-.38,.72,.045);
 vec3 beam=normalize(vec3(.4+lamp.x,.63+lamp.y,.82));
 v+=1.4*pow(max(dot(r,beam),0.),22.);
 return mix(vec3(.025,.027,.035),vec3(.968,.97,1.),v);
}

vec3 metal(vec3 n,vec3 tint) {
 vec3 r=reflect(vec3(0,0,-1),normalize(n));
 vec3 env=studio(r);
 return mix(env*tint,env, .48*pow(1.-abs(n.z),4.))+.18*max(env-1.,0.);
}
void main() {
 vec2 p=(gl_FragCoord.xy/size-.5)*2.04;
 float d=dot(p,p);
 if(d>1.)discard;
 vec3 n=vec3(p,sqrt(1.-d));
 vec3 tint=p.x<0.?leftMetal:rightMetal;
 vec3 axis=normalize(vec3(sin(angle),.114,cos(angle)));
 vec3 side=vec3(cos(angle),0,-sin(angle));
 vec3 up=cross(axis,side);
 float height=dot(n,axis);
 float t=time;
 vec3 q=vec3(dot(n,side),dot(n,up),height);
 // Perturb the chrome normal with travelling waves in object space.
 vec3 wave=sin(q.yzx*7.+cos(q.zxy*5.+t*.7)*1.8+t);
 vec3 ripple=cos(q.xyz*12.+wave*1.6-t*.7);
 float flow=1.-smoothstep(.53,.7,abs(height));
 vec3 liquid=normalize(n+flow*(wave*.095+ripple*.031));
 vec3 c=metal(liquid,tint);
 c*=1.-.32*smoothstep(.65,1.,-p.y);
 float px=2.04/size;
 // A fine machined seam and the rim at each aperture.
 float seam=abs(height+.44);
 c*=.26+.74*smoothstep(.001,.004+px,seam);
 c+=.16*band(height,-.448,-.444,px);
 if(height>.683 || height<-.916) {
  bool front=height>0.;
  float signZ=front?1.:-1.;
  float cap=front?.694:.925;
  vec3 face=axis*signZ;
  if(dot(n,face)>cap) {
   if(face.z<.001)discard;
   vec3 hit=n-vec3(0,0,(dot(n,face)-cap)/face.z);
   vec2 uv=vec2(dot(hit,side),dot(hit,up))/sqrt(1.-cap*cap);
   float radius=length(uv);
   if(radius>1.) discard;
   vec3 radial=(side*uv.x+up*uv.y)/max(radius,.0001);
   float a=atan(uv.y,uv.x);
   float light=.5+.5*dot(radial,normalize(vec3(-.54+lamp.x,.83+lamp.y,.32)));
   float ring=.48+.4*cos(2.*a+lamp.x*.8)+.1*sin(5.*a);
   vec3 silver=tint*vec3(.96,.98,1.);
   c=metal(normalize(face+radial*(radius-.987)*48.),tint);
   if(radius<.975)c=vec3(.028);
   if(radius<.961)c=silver*(.3+.89*ring+.064*sin(radius*1000.));
   if(radius<.935)c=silver*(.1+.83*(1.-light));
   if(radius<.916)c=vec3(.018);
   // Dense staggered perforations over a curved charcoal grille.
   if(radius<.897){
    vec2 grid=uv*(front?76.:36.);
    grid.x+=.5*mod(floor(grid.y),2.);
    vec2 cell=fract(grid)-.5;
    float aa=clamp(px*(front?70.:44.)/face.z,.05,.47);
    float hole=smoothstep(.32-aa*.5,.32+aa*.5,length(cell));
    float shade=.067+.28*light*radius+.04*(1.-radius);
    shade*=.42+.58*(1.-smoothstep(.76,.899,radius));
    c=vec3(.011)+vec3(.93,.98,1.)*shade*hole*(1.+.65*cell.y);
   }
   if(front) {
    float led=length(uv-vec2(0.,-.76));
    c+=vec3(1.,.22,.036)*(.48*exp(-50.*led)+1.-smoothstep(.008,.015,led));
    if(radius<.555)c=vec3(.018);
    if(radius<.537)c=silver*(.3+.69*ring);
    if(radius<.524)c=vec3(.016);
    if(radius<.51){
     float rubber=sin((radius-.38)*24.);
     c=vec3(.039,.042,.046)+(.112+.152*(light-.5)*rubber)*smoothstep(.32,.96,rubber);
    }
    if(radius<.378)c=vec3(.115,.124,.138)*(.35+1.65*(1.-light)+.16*sin(radius*670.));
    if(radius<.211)c=vec3(.013);
    if(radius<.198)c=metal(normalize(face+radial*radius*4.3),tint)*(.94-.27*radius);
   } else {
    if(radius<.28)c=vec3(.018);
    if(radius<.085)c=vec3(1.,.29,.04);
   }
  }else c=metal(normalize(n+axis*(height-signZ*cap)*18.),tint);
 }
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
 colour=vec4(c+.022*(grain-.5),smoothstep(0.,px*2.,1.-d));
 colour.rgb*=colour.a;
}`;

export type View = { angle: number; left: number[]; right: number[] };

export function createMetal(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: false, depth: false });
  if (!gl) return null;
  const program = gl.createProgram();
  if (!program) return null;
  const attach = (type: number, source: string) => {
    const shader = gl.createShader(type);
    if (!shader) return;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  };
  attach(
    gl.VERTEX_SHADER,
    `#version 300 es
 void main(){
 gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);
 }`,
  );
  attach(gl.FRAGMENT_SHADER, surface);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const size = uniform("size"),
    angle = uniform("angle"),
    time = uniform("time"),
    lamp = uniform("lamp"),
    left = uniform("leftMetal"),
    right = uniform("rightMetal");
  return {
    draw(view: View, seconds: number, x: number, y: number, width: number) {
      if (canvas.width !== width || canvas.height !== width) {
        canvas.width = canvas.height = width;
        gl.viewport(0, 0, width, width);
      }
      gl.uniform1f(size, width);
      gl.uniform1f(angle, (view.angle * Math.PI) / 180);
      gl.uniform1f(time, seconds);
      gl.uniform2f(lamp, x, y);
      gl.uniform3fv(left, view.left);
      gl.uniform3fv(right, view.right);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.useProgram(null);
      gl.deleteProgram(program);
    },
  };
}
