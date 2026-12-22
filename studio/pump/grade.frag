#version 330
in vec2 uv;
uniform sampler2D art, titles;
uniform float time,weight;
out vec4 frag;
void main(){
    vec4 src=textureLod(art,uv,0.);
    float lod=clamp(log2(1.+src.w*17.),0.,4.);
    vec3 c=textureLod(art,uv,lod).rgb;
    vec3 halo=textureLod(art,uv,4.).rgb*.55+textureLod(art,uv,6.).rgb*.45;
    c+=.133*max(vec3(0.),halo-.53);
    c*=.87-.41*dot(uv-.5,uv-.5);
    c=clamp((c*(2.5*c+.055))/(c*(2.26*c+.81)+.21),0.,1.);
    c=pow(c,vec3(.4545));
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))+time*.093));
    c+=(grain-.5)*.021;
    // Soft shade for the calendar lettering throughout the day/night dissolve.
    float dist=length((uv-vec2(1.,.377))*vec2(1.38,.96));
    float shade=smoothstep(9.91,10.42,time)*(1.-smoothstep(.31,.89,dist));
    c=mix(c,vec3(.01,.107,.19),shade*.70);
    vec4 ink=texture(titles,vec2(uv.x,1.-uv.y));
    frag=weight*vec4(mix(c,ink.rgb,ink.a),1.);
}
