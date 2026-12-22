#version 330
in vec3 P,N,C,U;
flat in int M;
out vec4 frag;
uniform float time,focus;
uniform vec3 eye;
float sat(float a){return clamp(a,0.,1.);}
float sq(float a){return a*a;}
float g(float a){return exp(-a*a);}
float sd(vec2 p,vec2 b,float r){
    vec2 q=abs(p)-b+r;
    return length(max(q,0.))+min(0.,max(q.x,q.y))-r;
}
float aa(float d){return 1.-smoothstep(-.002,.002,d);}
vec2 hash(vec2 p){
    vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
    a+=dot(a,a.yzx+33.33);
    return fract((a.xx+a.yz)*a.zy);
}
float noise(vec2 p){
    vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hash(i).x,hash(i+vec2(1,0)).x,f.x),
               mix(hash(i+vec2(0,1)).x,hash(i+1.).x,f.x),f.y);
}
vec3 display(vec2 p){
    vec3 aqua=vec3(.08,1.,.82), white=vec3(.80,1.,1.);
    vec3 col=mix(vec3(.003,.009,.032),vec3(.005,.049,.091),sat(.45+.54*p.y));
    float x=p.x+.17;
    // Successive soft rises, drawn across the screen as the pump turns.
    float y=.12*sin(x*5.-.5)+.069*sin(x*8.+1.8)+.060*cos(x*3.)+.055*x;
    float line=p.y-y+.058, endX=-1.07+1.96*smoothstep(-.37,1.73,time);
    float crop=step(-1.07,p.x)*step(p.x,endX);
    for(int i=-1;i<2;i++)
        col+=vec3(.13,.25,.33)*aa(abs(p.y-.31*float(i)+.05)-.002)
             *aa(abs(p.x)-1.06)*step(.54,fract(p.x*16.));
    col+=aqua*(.14*exp(-abs(line)*5.)*step(line,0.)+.93*aa(abs(line)-.016)+.15*g(line*26.))*crop;
    float h=length(vec2(p.x-endX,line));
    col+=vec3(1.2,.66,.115)*(aa(h-.052)+.34*g(h*9.))+white*aa(h-.029);
    vec2 b=p-vec2(.925,.59);
    col+=white*aa(abs(sd(b,vec2(.106,.051),.018))-.008);
    col+=white*aa(sd(b-vec2(.123,0),vec2(.009,.022),.006));
    col+=aqua*aa(sd(b+vec2(.022,0),vec2(.061,.029),.007));
    for(int i=0;i<4;i++){
        float ht=.019+.013*float(i);
        col+=white*aa(sd(p-vec2(.54+.053*float(i),.523+ht),vec2(.015,ht),.009));
    }
    // Luminous drop and reservoir gauge.
    vec2 d=p-vec2(-.947,.584);
    float rad=.073*sqrt(max(0.,1.-sq((d.y+.021)/.079)));
    if(d.y>0.)rad=.070*max(0.,1.-d.y/.118);
    col+=aqua*aa(abs(d.x)-rad)*step(-.10,d.y)*step(d.y,.117);
    for(int i=0;i<6;i++)
        col+=(i<5?aqua:vec3(.046,.15,.2))*aa(sd(p-vec2(-.771+.099*float(i),.58),vec2(.037,.031),.011));
    for(int i=0;i<4;i++)
        col+=(i==0?aqua:vec3(.06,.17,.23))*aa(sd(p-vec2(-.81+.54*float(i),-.611),vec2(.201,.035),.027));
    return col;
}

vec3 tissue(vec3 p,vec3 n){
    float y=p.y+.035*sin(4.*p.x)+.013*sin(11.*p.x);
    float below=1.-smoothstep(-.64,-.44,y);
    vec3 c=mix(vec3(.68,.113,.091),vec3(1.,.52,.265),smoothstep(-.47,.06,y));
    c=mix(c,vec3(.98,.37,.233),smoothstep(-.175,-.12,y));
    c=mix(c,vec3(1.,.59,.32),smoothstep(-.083,-.03,y));
    c+=.027*sin(59.*y)*smoothstep(-.6,-.04,y);
    // Uneven, softly rounded lobules in the deeper layer.
    if(below>0.){
        vec2 v=p.xy*vec2(2.53,3.24);
        float nearest=9.,second=9., seed=0.;
        vec2 center=vec2(0);
        for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
            vec2 k=vec2(i,j), rnd=hash(floor(v)+k);
            vec2 q=fract(v)-k-.5-(rnd-.5)*.69;
            float b=dot(q,q);
            if(b<nearest){
                second=nearest; nearest=b; center=q; seed=rnd.y;
            }else second=min(second,b);
        }
        float edge=sqrt(second)-sqrt(nearest);
        float l=smoothstep(-.13,.27,edge);
        vec3 fat=mix(vec3(.88,.237,.056),vec3(1.,.55,.143),seed);
        fat*=.58+.32*l+.28*(center.y-center.x)-.22*nearest;
        fat+=vec3(1.,.78,.48)*(.19*g(length(center-vec2(-.12,.16))*4.)+.14*g(edge*15.));
        c=mix(c,fat,below);
    }
    float radial=length(P.xz-vec2(11.,0.));
    vec3 top=vec3(.93,.366,.214)*(.86+.11*noise(P.xz*29.)+.065*noise(P.xz*98.));
    top*=.46+.54*smoothstep(1.53,1.86,radial);
    float offset=length(P.xz-vec2(11.24,-.11));
    top*=.59+.41*smoothstep(1.04,1.86,offset);
    float h=clamp((9.64-P.x)/7.47,0.,1.);
    float cable=-.51*pow(abs(sin(6.283*h)),2.)+.45*pow(abs(sin(3.1416*h)),2.);
    top*=1.-.29*g((P.z-cable+.16)/(.12+.12*abs(P.y)))*smoothstep(7.6,9.,P.x)*(1.-smoothstep(9.94,10.21,P.x));
    c=mix(c,top,smoothstep(.01,.96,n.y));
    c*=1.-.22*g((P.x-11.-.08*p.y*p.y)*6.)*smoothstep(-1.49,-1.12,p.y);
    c*=.87+.13*noise(p.xy*85.);
    return c;
}

void main(){
    vec3 v=normalize(eye-P), n=normalize(N);
    vec3 r=reflect(-v,n);
    float f=pow(1.-sat(dot(v,n)),3.);
    vec3 key=normalize(vec3(-.68,.82,.58)), rim=normalize(vec3(1.,.51,-.67));
    float nl=dot(n,key), nr=dot(n,rim);
    vec3 diffuse=vec3(.173,.226,.312)+vec3(.92,.788,.69)*sat(.89*nl+.14)
                +vec3(.31,.36,.41)*sat(nr)+.068*n.y;
    vec3 c=pow(C, vec3(2.18));
    if(M==9 && time<2.99)discard;
    if(M==9)c=tissue(U,n);
    if(M==7){
        c*=.93+.048*sin(P.x*210.)*sin(P.z*210.);
        c*=.64+.36*smoothstep(1.07,1.34,length(P.xz-vec2(11.,0.)));
    }
    float spec1=sat(dot(n,normalize(v+key))), spec2=sat(dot(n,normalize(v+rim)));
    float strip=g((r.x+.34*r.y+.67)/.124)+.68*g((r.x+.34*r.y-.78)/.051);
    float panel=g((r.y-.51)/.28)*smoothstep(-.43,.62,-r.x+.2);
    vec3 refl=vec3(.89,.96,1.)*(strip*.48+panel*.63+g((r.y-.86)*10.))
             + vec3(1.1,.76,.4)*g((r.y+.74)*14.);
    vec3 lit=c*diffuse;
    lit+=vec3(1.,.96,.93)*(.49*pow(spec1,66.)+.76*pow(spec2,52.));
    lit+=refl*(.093+f*.46)+vec3(.094,.16,.18)*f;
    if(M==2){
        lit=c*(.21+1.51*refl+.69*pow(.49+.49*sin(r.y*16.+r.x*4.),2.));
        lit+=.72*pow(spec1,75.);
    }
    if(M==3 || M==4){
        lit=(M==4 ? display(U.xy) : c)+refl*(.033+f*.21)+f*.18;
    }
    if(M==5)lit=c*1.45;
    if(M==6 || M==8){
        float x=U.x;
        float travel=1.46+9.54*smoothstep(2.22,5.60,time);
        float pulse=mod(x-2.76*(time-5.06)-10.6+1.24,2.48)-1.24;
        if(M==6 && time<5.06){
            float locked=travel+.22*sin(6.*time)*smoothstep(2.87,3.55,time);
            float phase=mix(locked,10.6+2.76*(time-5.06),smoothstep(4.72,5.06,time));
            phase+=min(0.,time-2.54)*1.68;
            pulse=mod(x-phase+1.24,2.48)-1.24;
        }
        float glow=g(pulse/.192)+.21*g(pulse/.43);
        float edge=sat(dot(n,v));
        float core=smoothstep(.62,.87,edge);
        vec3 shell=mix(vec3(.006,.089,.18),vec3(.69,.98,1.),pow(1.-edge,2.));
        shell+=.31*refl+.097*nl+.35*g((edge-.59)*18.);
        lit=mix(shell,vec3(.001,.26,.32)*(.24+.83*edge),core);
        lit=mix(lit,vec3(2.8,.59,.012)*glow, smoothstep(.025,.83,glow)*(.48+.50*core));
        lit+=vec3(1.4,.95,.42)*g(pulse/.066)*core;
        lit+=vec3(.76,1.,1.)*(pow(spec1,46.)+.42*g((edge-.86)*24.)*sat(n.y+.34));
    }
    if(M==9){
        lit=c*(.715+.26*nl+.054*n.y)+.055*pow(spec1,9.);
        vec2 delta = P.xy-vec2(11.128,-1.196);
        float age=mod(time-6.558,.89855);
        float burst=g(length(delta)/(.13+age*.45))*(1.-age);
        lit+=vec3(1.76,.66,.04)*burst*smoothstep(6.1,6.64,time);
        if (P.y<-.62 && time>6.03) {
            for(int i=0;i<13;i++) {
                float k=float(i);
                float life=mod(time-6.28-k*.18,1.74);
                vec2 drift=vec2(.72*sin(k*2.4),-.14+.38*cos(k*2.4));
                float d=length(delta-drift*life*.73);
                lit+=vec3(2.3,1.3,.46)*(.33*g(d/.087)+g(d/.031))*(1.-smoothstep(.37,1.69,life))*smoothstep(6.26,7.09,time)*(1.-smoothstep(9.72,10.01,time));
            }
        }
    }
    if(M==1 && P.x>9.){
        lit*=.72;
        float rad=length(P.xz-vec2(11.,0.));
        float phase=mod(time-5.18,.89855);
        lit+=vec3(1.25,.67,.093)*g((rad-phase*3.)*6.)*(1.-smoothstep(.0,.4,phase))*.75;
    }
    if(M==1 && P.x>9. && P.y<.42)
        lit*=.69+.31*smoothstep(.06,.37,P.y);
    float night=smoothstep(9.84,10.53,time)*(1.-smoothstep(10.63,11.54,time));
    lit*=mix(vec3(1.),vec3(.20,.41,.73),night);
    float blur=clamp(abs(1.-focus/length(P-eye))-.092,0.,.77);
    if(M==9)blur*=.44;
    if(M==6)blur*=.22;
    frag=vec4(max(vec3(0.),lit), blur);
}
