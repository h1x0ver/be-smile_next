// A fullscreen triangle projects the arc and its reflection onto the same surface.
const vertex = `#version 300 es
out vec2 uv;
void main() {
  uv = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
  gl_Position = vec4(uv, 0., 1.);
}`;

const fragment = `#version 300 es
precision highp float;
uniform vec2 pointer;
uniform float phase;
uniform float pixel;
uniform vec2 pulse; // horizontal origin, age in seconds
in vec2 uv;
out vec4 outColor;

float box(float d, float size,float soft) {
  return 1.-smoothstep(size,size+soft,abs(d));
}
float sq(float f) {return f*f;}
float beam(float x,float width) {return exp(-sq(x/width));}

const vec3 ink=vec3(8.,9.,10.)/255.;
const vec3 ice=vec3(.50,.87,1.);
const vec3 gold=vec3(1.,.805,.635);

vec3 environment(vec3 d, float arc){
  float x = d.x-.1*arc-.16*pointer.x;
  float y = d.y+.26*d.x+.10*sin(arc*3.4+phase)+.12*pointer.y;
  float z = d.z;
  vec3 v = vec3(.022,.027,.034);
  v += vec3(.6,.675,.71)*smoothstep(-.04,.74,y);
  v += vec3(.15,.17,.2)*beam(y+.62,.18);
  v += mix(ice,vec3(1.),.74)*box(y-.54,.043,.165);
  v *= 1.-.94*box(x+.25*z+.29,.12,.29);
  v += ice*.82*beam(y+.76,.05);
  v += mix(gold,vec3(1.),.53)*.96*box(x+.3*z-.72,.055,.31);
  v += vec3(.65,.72,.76)*box(y-.155,.012,.018);
  v += gold*box(y+.96,.026,.09);
  v += ice*.84*box(x-.31*z+.66,.018,.084);
  v += vec3(1.)*.93*box(x-.04-.35*z,.05,.21)*smoothstep(-.28,.3,y);
  v += vec3(.78,.92,1.)*beam(y+.22,.034)*smoothstep(.4,.82,z);
  v += vec3(.62,.93,1.)*beam(y-.01,.043)*smoothstep(.25,.8,-z);
  return v;
}

vec4 smile(vec2 p,float blur) {
  // Orthographic intersection with a rounded arc, including its two end caps.
  vec2 q=p;
  float rot=.082+.045*pointer.x;
  q=mat2(cos(rot),-sin(rot),sin(rot),cos(rot))*q;
  q.y -= .648 + .016*sin(phase*1.7) + .052*beam(pulse.y-.32,.2);
  float arc=clamp(atan(q.x,-q.y),-1.263,1.263);
  vec2 spine=vec2(sin(arc),-cos(arc))*.93;
  vec2 offset=q-spine;
  float radius=.133;
  float sd=length(offset)-radius;
  if(sd>=blur)return vec4(0.);
  vec2 n=offset/radius;
  float h=sqrt(max(.0,1.-dot(n,n)));
  vec3 normal=normalize(vec3(n*.72,h));
  normal.x += .092*sin(arc*5.7+phase*.87)+.08*pointer.x;
  normal.x += .082*beam(arc-pointer.x*1.32,.33);
  normal.y += .06*cos(arc*4.5+phase)+.07*pointer.y;
  normal=normalize(normal);
  vec3 reflected=reflect(vec3(0.,0.,-1.),normal);
  vec3 color=environment(reflected,arc);
  float rim=pow(1.-h,2.);
  color = min(color,.73)+.31*(1.-exp(-max(color-.73,0.)*3.3));
  color=mix(color,vec3(.95,1.,1.),rim*.75);
  return vec4(color,1.-smoothstep(-blur,blur,sd));
}

void main(){
  vec2 p = uv*vec2(1.32,.99);
  p.y += .06;
  float t=phase;
  vec3 bg=ink+vec3(.059,.104,.128)*exp(-sq(p.x/.92)-sq((p.y+.17)/.56));
  float floorY=-.473;
  float depth=floorY-p.y;
  if(depth>-.25) {
    float r=length(vec2(p.x,depth*4.2));
    float waves=sin(32.*r-3.*t+.76*sin(p.x*7.)+.28*sin(depth*97.))*exp(-1.43*r)
                +.19*sin(r*40.+t)*exp(-1.45*r);
    float noise=.26*sin(depth*153.+p.x*20.+t)+.25*cos(depth*261.-p.x*12.+t*.6);
    float distanceToTap=length(vec2(p.x-pulse.x,depth*4.2));
    float front=distanceToTap-pulse.y*1.35;
    float ripple=sin(34.*front)*beam(front+.24,.31)*exp(-.85*pulse.y)*smoothstep(0.,.11,pulse.y);
    waves+=1.25*ripple;
    float distort=.086*waves+.017*noise;
    vec2 reflection=vec2(p.x+.12*distort,2.*floorY-p.y+distort);
    float blur=.015+.16*max(depth,0.);
    vec4 reflectionColor=smile(reflection,blur);
    float pool=exp(-sq(p.x/.85)-sq(depth/.21));
    vec3 water=ink+pool*(vec3(.19,.27,.298)*(.62+waves+.2*noise));
    water+=ice*pool*.122*beam(waves-.26,.083);
    water+=ice*.017*noise*pool;
    water+=ice*.34*abs(ripple)*beam(depth,.25);
    water+=reflectionColor.rgb*reflectionColor.a*.46*exp(-max(0.,depth)*3.45);
    bg=mix(bg,water,smoothstep(-.25,-.025,depth));
  }
  vec4 metal=smile(p,pixel);
  vec3 rgb=mix(bg,metal.rgb,metal.a);
  float fade=1.-smoothstep(.81,1.,abs(uv.x));
  fade*=1.-smoothstep(.8,1.,abs(uv.y));
  // Screen compositing needs pure black at the boundary of the canvas.
  outColor=vec4(max(rgb-ink,0.) / (1.-ink) * fade,1.);
}`;

export function createChromeScene(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", {
    alpha: false, antialias: false, depth: false, powerPreference: "low-power",
  });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(program);
      return;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const pointer = gl.getUniformLocation(program, "pointer");
  const phase = gl.getUniformLocation(program, "phase");
  const pixel = gl.getUniformLocation(program, "pixel");
  const pulse = gl.getUniformLocation(program, "pulse");

  return {
    draw(x: number, y: number, time: number, origin: number, age: number) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(pixel, 2.15 / canvas.width);
      gl.uniform2f(pointer, x, y);
      gl.uniform1f(phase, time);
      gl.uniform2f(pulse, origin, age);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteProgram(program);
    },
  };
}
