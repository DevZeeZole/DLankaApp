/** The small programs that run on the graphics card. By night the blades glow; below the dawn line they are paper in daylight. */
export const DAY = `uniform vec2 dawn;float dayAt(float y){return 1.-smoothstep(dawn.x,dawn.y,y);}`;
export const BV = `#version 300 es
in vec3 p,n;in vec3 at,X,Y,s,c;in float q;uniform mat4 view;uniform vec2 shift;out vec3 vn,vw,vc,vb;out float vg;
void main(){vec3 Z=cross(X,Y);vec3 l=p*s;vw=at+X*l.x+Y*l.y+Z*l.z;vn=X*n.x+Y*n.y+Z*n.z;vc=c;vb=vec3(p.x,p.y+.5,p.z);vg=q;gl_Position=view*vec4(vw,1.);gl_Position.xy+=shift*gl_Position.w;}`;
export const BF = `#version 300 es
precision highp float;in vec3 vn,vw,vc,vb;in float vg;uniform vec3 eye;out vec4 o;${DAY}
void main(){vec3 n=normalize(vn),v=normalize(eye-vw);if(dot(n,v)<0.)n=-n;vec3 l=normalize(vec3(-.45,.8,.55));
float f=pow(clamp(1.-dot(n,v),0.,1.),3.),d=max(dot(n,l),0.),y=vb.y*vb.y,rim=smoothstep(.94,1.,vb.y),top=smoothstep(.36,.5,abs(vb.z));
vec3 a=vc*(.1+.3*d+.42*y)+mix(vc,vec3(.3,.52,1.),.4)*(rim*.75+top*(.14+.5*y)+f*.25)+(vc*1.9+.3)*vg;
vec3 b=mix(vc,vec3(.86,.92,1.),.2-.16*y)*(.74+.36*d)+vec3(.8,.9,1.)*(f*.12+top*.05);b=mix(b,vc*.8,rim*.5);
o=vec4(mix(a,b,dayAt(gl_FragCoord.y)),1.);}`;
export const QV = `#version 300 es
in vec2 p;out vec2 u;void main(){u=p+.5;gl_Position=vec4(p*2.,0.,1.);}`;
export const DF = `#version 300 es
precision highp float;in vec2 u;uniform sampler2D t;uniform vec2 d;uniform float cut,H;out vec4 o;${DAY}
void main(){vec3 c=vec3(0.);float w[5]=float[](.227,.194,.121,.054,.016);for(int i=-4;i<=4;i++){vec2 q=u+d*float(i);vec4 s=texture(t,q);vec3 k=s.rgb*s.a;if(cut>0.)k=max(k-cut,0.)*(1.-dayAt(q.y*H));c+=k*w[abs(i)];}o=vec4(c,1.);}`;
export const EF = `#version 300 es
precision highp float;in vec2 u;uniform sampler2D t,a,b;uniform vec2 heart;uniform float asp,H;uniform vec2 climb;out vec4 o;${DAY}
float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 q=(u-heart)*vec2(asp,1.);float d=dayAt(u.y*H);vec4 s=texture(t,u);
float up=mix(climb.x,climb.y,u.y);vec3 n=mix(vec3(.0028,.0068,.028),vec3(.016,.056,.24),up*up*.9+up*.1)+vec3(.004,.02,.09)*exp(-dot(q,q)*4.2)*.75;
vec3 c=mix(n,s.rgb,s.a)+(texture(a,u).rgb*.3+texture(b,u).rgb*.3)*(1.-d);c=c*(1.+c*.1)/(1.+c*.36);
vec3 w=mix(vec3(1.),vec3(.89,.935,1.),exp(-dot(q,q)*2.6)*.75);vec3 az=vec3(.19,.36,.93);c=mix(mix(c,az,smoothstep(0.,.55,d)*(1.-s.a)),mix(w,s.rgb,s.a),smoothstep(.3,1.,d));c=pow(c,vec3(1./2.2));o=vec4(c+(r(u*917.)-.5)*.01,1.);}`;
