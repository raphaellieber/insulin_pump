#version 330
in vec2 uv;
out vec4 frag;
uniform float time;
float hash(float p){return fract(52.982*fract(p*.06711056+p*.00583715));}
float bell(float x){return exp(-x*x);}
void main(){
    float t=time;
    float night=smoothstep(9.84,10.53,t)*(1.-smoothstep(10.63,11.54,t));
    vec2 p=uv*vec2(1.777778,1.);
    float ride=smoothstep(2.18,5.67,t);
    float down=smoothstep(5.24,6.98,t)*(1.-smoothstep(9.71,11.7,t));
    float horizon=.38-.117*(1.-smoothstep(2.2,3.68,t))+.025*sin(t*1.4)+down*.13-.23*bell((t-4.9)*1.5);
    vec2 q=vec2(p.x+.073*t+ride*2., p.y-horizon);
    float tint=sin(q.x*2.+q.y*1.5)*.5+.5;
    vec3 sky=mix(vec3(.08,.59,.73),vec3(.52,.905,.877),tint);
    sky=mix(sky,vec3(1.14,1.02,.725),.93*bell(q.y*3.43));
    vec3 sea=mix(vec3(.012,.231,.322),vec3(.043,.683,.714),smoothstep(-.47,0.,q.y));
    sea+=.13*bell((q.y-.008)*12.);
    vec3 c=mix(sea,sky,smoothstep(-.07,.048,q.y));
    c=mix(c,mix(vec3(.012,.022,.097),vec3(.051,.164,.31),bell(q.y*4.4)),night);
    // A soft travelling reflection across the bay.
    float sunX=.30-.06*t+ride*1.15;
    for(int i=0;i<57;i++){
        float k=float(i);
        vec2 b=vec2(2.35*fract(hash(k+34.)-ride*.24-.018*t)-.25,
                    -.44*hash(k+11.)+.009*sin(2.*t+k));
        vec2 d=vec2(p.x,q.y)-b;
        float size=.009+.053*hash(k+69.);
        d.y*=1.33;
        float shine=.025+.83*bell((b.x-sunX)*3.2);
        c+=vec3(1.35,1.24,.87)*shine*(.58+.33*sin(k+2.5*t))*
              (1.-smoothstep(size*.28,size*1.34,length(d)));
    }
    vec2 sun=vec2(sunX,.741+.031*sin(t));
    float a=length(p-sun);
    c+=vec3(1.3,.83,.36)*(.39*bell(a*3.8)+.92*(1.-smoothstep(.089,.134,a)))*(1.-night);
    c+=vec3(.99,.71,.32)*.39*bell(length(p-vec2(.019,.96))*1.6)*(1.-night);
    if(night>0.){
        for (int i=1;i<29;i++){
            float f=float(i);
            vec2 d=p-vec2(1.78*hash(3.68*f*f),.72+.3*hash(f*.72+f*f));
            float sparkle=.61+.31*sin(f+t*7.);
            c+=vec3(1.,.96,.74)*night*sparkle*(.7*bell(length(d)*137.)+.12*bell(length(d)*66.));
        }
    }
    frag=vec4(c, .18);
}
