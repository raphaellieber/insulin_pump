"""Render the pump chapter. Run from the project root. See README.md."""
import argparse
import math
from pathlib import Path
import subprocess as sp
from functools import lru_cache

import moderngl as gl
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent
FPS = 30
TAU = 2 * math.pi
args = argparse.ArgumentParser()
args.add_argument('--frames', nargs='+', type=float, help='Render stills at these seconds')
args.add_argument('--samples', type=int, choices=[1,4], default=4)
args.add_argument('--width', type=int, default=1920)
args.add_argument('--ffmpeg', default='ffmpeg')
opt = args.parse_args()
W, H = opt.width, opt.width * 9 // 16
work = Path('test-results/pump')
work.mkdir(parents=True, exist_ok=True)
ctx = gl.create_standalone_context()
print(ctx.info['GL_RENDERER'], W, H, flush=True)


def ease(x):
    a = np.clip(x, 0., 1.)
    return a*a*(3-2*a)


def unit(a):
    return a / np.maximum(1e-8, np.linalg.norm(a, axis=-1, keepdims=True))


def tube_y(x):
    u = np.clip((x-2.13)/7.47, 0, 1)
    return .48 - .19*ease(u) + np.sin(TAU*u)*np.sin(np.pi*u)*.47


def tube_z(x):
    u = np.clip((x-2.13)/7.47, 0, 1)
    return -.51*np.sin(TAU*u)**2 + .45*np.sin(np.pi*u)**2


def path(x):
    return np.stack([x, tube_y(x), tube_z(x)], axis=-1)


# Each vertex carries an albedo, a material index and local coordinates.
batches = []
def mesh(p, n, color, mat=0, uv=None):
    if uv is None:
        uv = p
    data = np.concatenate([p, n, np.broadcast_to(color, p.shape),
                           np.full(p.shape[:-1]+(1,), mat), uv], axis=-1)
    w = data.shape[1]
    k = np.arange(data.shape[0]*w).reshape(-1, w)[:-1, :-1].reshape(-1, 1)
    ix = k + np.array([0, w, 1, 1, w, w+1])
    batches.append((data.reshape(-1, 13), ix.flatten()))


navy = (.055, .126, .202)
steel = (.52, .635, .70)
mint = (.04, .71, .69)
cream = (.98, .975, .922)
ink = (.015, .035, .084)
gold = (.98, .62, .16)


def casing(center, width, height, depth, radius, edge, color, mat=0):
    # Rounded rectangular profile, swept around a second bevel at the rim.
    a = np.linspace(0, TAU/4, 25)
    th = np.concatenate([a+i*TAU/4 for i in range(4)] + [[TAU]])[None, :]
    signs = np.repeat([[1, 1], [-1, 1], [-1, -1], [1, -1]], len(a), axis=0)
    sx, sy = np.vstack([signs, [1, 1]]).T
    b = np.linspace(0, TAU/4, 12)
    phi = np.r_[-b[::-1], b][:, None]
    r = radius-edge+edge*np.cos(phi)
    x = sx*(width/2-radius)+np.cos(th)*r
    y = sy*(height/2-radius)+np.sin(th)*r
    z = np.broadcast_to(np.repeat([-1, 1], len(b))[:, None]*(depth/2-edge)
                        + edge*np.sin(phi), x.shape)
    p = np.stack([x, y, z], -1)
    n = np.stack([np.cos(th)*np.cos(phi), np.sin(th)*np.cos(phi),
                  np.broadcast_to(np.sin(phi), x.shape)], -1)
    def add(q, normals):
        mesh(q+center, normals, color, mat, q)
    add(p, n)
    for i in [0, -1]:
        add(np.array([p[i], p[i]*[0, 0, 1]]), np.array([n[i], n[i]]))


def lathe(c, profile, color, mat=0, axis='y', seg=112):
    a = np.linspace(0, TAU, seg+1)[None, :]
    r, h = np.array(profile).T[:, :, None]
    p = np.stack([r*np.cos(a), h+0*a, r*np.sin(a)], -1)
    dh, dr = np.gradient(h, axis=0), np.gradient(r, axis=0)
    n = unit(np.stack([dh*np.cos(a), -dr+0*a, dh*np.sin(a)], -1))
    order = dict(y=[0, 1, 2], x=[1, 2, 0], z=[0, 2, 1])[axis]
    mesh(p[..., order]+c, n[..., order], color, mat, p)


def disk(c, r, h, bevel, color, mat=0, axis='y'):
    profile = [(0, -h/2)]
    for sign in [-1, 1]:
        for a in np.linspace(-TAU/4, 0, 9) if sign < 0 else np.linspace(0, TAU/4, 9):
            profile.append((r-bevel+bevel*math.cos(a), sign*(h/2-bevel)+bevel*math.sin(a)))
    lathe(c, profile+[(0, h/2)], color, mat, axis)


def hose(centers, radius, color, mat, distance):
    v = unit(np.gradient(centers, axis=0))
    u = unit(np.cross(v, [0, 0, 1]))
    w = np.cross(v, u)
    a = np.linspace(0, TAU, 49)[None, :, None]
    n = u[:, None]*np.cos(a)+w[:, None]*np.sin(a)
    p = centers[:, None]+n*radius
    uv = p.copy()
    uv[..., 0] = distance[:, None]
    mesh(p, n, color, mat, uv)


# Pump, ceramic rim, side key, inset lens, control ring and stepped outlet.
casing((0, 0, -.044), 3.36, 2.13, .68, .385, .155, navy, 1)
casing((0, 0, .193), 3.364, 2.134, .152, .386, .069, steel, 2)
casing((0, 0, .226), 3.37, 2.14, .09, .389, .041, ink, 1)
casing((0, 0, .265), 3.334, 2.104, .103, .374, .047, navy, 1)
casing((0, 0, .311), 3.22, 1.99, .077, .317, .036, ink, 3)
casing((-.236, 0, .347), 2.458, 1.669, .021, .204, .008, ink, 4)
casing((-.82, 1.065, -.02), .68, .11, .22, .054, .048, mint, 1)
for rad, depth, col, mat in [(.204, .352, steel, 2), (.186, .36, ink, 3),
                              (.142, .365, mint, 5), (.12, .369, navy, 3)]:
    disk((1.287, 0, depth), rad, .024, .011, col, mat, 'z')
for x, r, length, col, mat in [(1.67,.209,.17,ink,1), (1.78,.176,.19,steel,2),
                                (1.905,.15,.193,cream,1), (2.057,.108,.18,mint,1)]:
    disk((x, .48, 0), r, length, .024, col, mat, 'x')
for x in np.linspace(1.85, 1.98, 6):
    disk((x, .48, 0), .162, .018, .007, cream, 1, 'x')

x = np.linspace(2.12, 10.12, 640)
hose(path(x), .079, (.21,.74,.79), 6, x)
# Adhesive, hub, snap fitting and tube entry.
hub = 11.
disk((hub, .021, 0), 1.62, .091, .036, cream, 7)
disk((hub, .106, 0), 1.127, .113, .041, (.7,.805,.813), 1)
disk((hub, .17, 0), 1.06, .108, .04, mint, 1)
lathe((hub,0,0), [(0,.202),(.97,.202),(1,.213),(1.004,.24),(.983,.314),
                  (.923,.415),(.814,.49),(.648,.545),(.45,.57),(.31,.576),(0,.576)], cream, 1)
disk((hub,.569,0), .4,.038,.016,steel,2)
disk((hub,.585,0), .327,.049,.02,mint,1)
disk((hub,.607,0), .196,.038,.017,cream,1)
for sign in [-1, 1]:
    casing((hub-.29,.291,sign*.90),.61,.137,.13,.065,.044,cream,1)
for x,r,l,col in [(9.66,.115,.21,mint),(9.83,.153,.23,steel),(10.014,.184,.32,cream)]:
    disk((x,.29,0), r,l,.028,col,1,'x')
s = np.linspace(0, 1, 100)
hose(np.stack([hub+.128*s**2, .055-1.25*s, .018*s], -1), .073, mint, 8, 11+s*1.25)


# Roll the surface into a rounded cut edge. The vertex shader moves the cut
# toward the cannula as the camera descends.
X = np.linspace(4, 23, 421)
Z = np.linspace(-18, -.052, 300)
theta = np.linspace(0, TAU/4, 24)
z = np.r_[Z, -.052+.052*np.sin(theta), np.zeros(120)]
y = np.r_[Z*0, .052*(np.cos(theta)-1), np.linspace(-.052, -6, 120)]
xx, zz = np.meshgrid(X, z)
yy = y[:,None] - .164*np.maximum(0, abs(xx-hub)-1.52)**2 - .054*np.minimum(zz+2,0)**2
yy += .012*np.sin(xx*4.2)*np.minimum(1,abs(yy)*3)
surf = np.stack([xx, yy, zz], -1)
mesh(surf, unit(np.cross(np.gradient(surf, axis=0), np.gradient(surf, axis=1))),
     (1.,.684,.50), 9, np.stack([xx, y[:,None]+0*xx, zz], -1))

vs = """#version 330
in vec3 position,normal,color,local;
in float material;
out vec3 P,N,C,U;
flat out int M;
uniform mat4 projection;
uniform float cut;
void main(){
    P=position; N=normal; C=color; U=local; M=int(material);
    if(M==9) P.z += cut;
    gl_Position=projection*vec4(P,1.);
}
"""
quad = """#version 330
out vec2 uv;
void main(){
    vec2 v=vec2(gl_VertexID==1 ? 2. : 0., gl_VertexID==2 ? 2. : 0.);
    uv=v; gl_Position=vec4(v*2.-1.,0.,1.);
}
"""
def shader(vs, filename):
    return ctx.program(vertex_shader=vs, fragment_shader=(ROOT/filename).read_text('utf8'))


geo = shader(vs,'material.frag')
sky = shader(quad,'sky.frag')
finish = shader(quad,'grade.frag')
vertices = np.vstack([b[0] for b in batches]).astype('f4')
indices = np.concatenate([b[1]+offset for b,offset in zip(batches,
                         np.cumsum([0]+[len(b[0]) for b in batches]))]).astype('i4')
scene = ctx.vertex_array(geo,[(ctx.buffer(vertices), '3f 3f 3f 1f 3f',
                         'position','normal','color','material','local')], ctx.buffer(indices))
sky_pass = ctx.vertex_array(sky, [])
grade_pass = ctx.vertex_array(finish, [])
light = ctx.texture((W,H), 4, dtype='f2')
light.repeat_x = light.repeat_y = False
canvas = ctx.framebuffer([light], ctx.depth_renderbuffer((W,H)))
graded = ctx.simple_framebuffer((W,H), components=4)
titles = ctx.texture((W,H), 4)
finish['art'] = 0
finish['titles'] = 1


def camera(t):
    # All shots share a single, continuous camera. Hold at the screen, ride
    # the line, move through the surface, then return above it.
    def s(a,b):
        return ease((t-a)/(b-a))
    fly = s(2.22,5.60)
    dip = s(4.98,6.66)
    lift = s(9.6,11.65)
    track = 1.5*s(-.32,1.49)-.04
    x = track + (hub-track)*fly
    x += .67*dip-.19*s(7,10)+1.04*lift
    y = tube_y(x)*s(1.8,3.15)*(1-s(4.22,5.62))+.12*fly-.669*dip+.245*lift
    z = tube_z(x)*s(2.34,3.12)*(1-s(4.68,5.47))
    target = np.array([x,y,z])
    az = -.78 + .96*s(-.58,2.61) + .15*s(2.3,3.52) - .76*s(3.62,5.4)
    az += .53*s(5.12,9.52) + .285*lift
    el = .29-.22*s(0,2.6)+.51*s(3.6,4.95)-.527*dip+.518*lift
    bank = -.181+.245*s(0,2.92)-.29*s(2.8,3.7)+.30*s(3.9,5.3)-.09*dip+.07*lift
    viewheight = 3.32+.97*s(0,1.48)-2.68*s(2.06,3.54)+1.69*s(3.83,5.4)
    viewheight += .28*dip-.625*s(6.6,9.68)+1.52*lift
    dist = viewheight*1.7
    out = np.array([math.sin(az)*math.cos(el),math.sin(el),math.cos(az)*math.cos(el)])
    eye = target + out*dist
    right = unit(np.cross([0.,1.,0.],out))
    up = np.cross(out,right)
    u = up*math.cos(bank)-right*math.sin(bank)
    r = np.cross(u, out)
    view = np.eye(4)
    view[:3,:3] = [r,u,out]
    view[:3,3] = -view[:3,:3]@eye
    proj = np.array([[3.4*H/W,0,0,0],[0,3.4,0,0],[0,0,-1.001,-.04002],[0,0,-1.,0]])
    return proj@view, eye, dist, 3.1*(1-s(4.99,6.03)+s(9.8,10.59))


def render_sample(t, jx, jy):
    ctx.disable(gl.BLEND)
    matrix, eye, dist, cut = camera(t)
    matrix[0] += (jx*2./W)*matrix[3]
    matrix[1] += (jy*2./H)*matrix[3]
    canvas.use()
    ctx.clear()
    ctx.disable(gl.DEPTH_TEST)
    sky['time'] = t
    sky_pass.render(vertices=3)
    ctx.enable(gl.DEPTH_TEST)
    geo['projection'].write(matrix.T.astype('f4').tobytes())
    geo['eye'] = tuple(eye)
    geo['cut'] = cut
    geo['time'] = t
    geo['focus'] = dist
    scene.render()
    ctx.disable(gl.DEPTH_TEST)
    graded.use()
    light.build_mipmaps(max_level=6)
    light.use(0)
    titles.write(overlay(t,matrix))
    titles.use(1)
    finish['time'] = t
    ctx.enable(gl.BLEND)
    ctx.blend_func = gl.ONE, gl.ONE
    finish['weight'] = 1 / opt.samples
    grade_pass.render(vertices=3)


def render(t):
    graded.clear()
    if opt.samples==1:
        render_sample(t,0,0)
    else:
        for i,(jx,jy) in enumerate([(-3,1),(1,3),(-1,-3),(3,-1)]):
            render_sample(max(0,t+(i-1.5)*.115/FPS),jx/8,jy/8)
    return graded.read(components=3)


# Draw the Hebrew in screen space so a moving camera never distorts it.
font_file = work/'rubik.ttf'
font = TTFont('node_modules/@fontsource-variable/rubik/files/rubik-hebrew-wght-normal.woff2')
font.flavor = None
font.save(font_file)


@lru_cache(maxsize=12)
def rubik(size, weight):
    face = ImageFont.truetype(str(font_file), size)
    face.set_variation_by_axes([weight])
    return face


def overlay(t, matrix):
    image = Image.new('RGBA', (W,H))
    draw = ImageDraw.Draw(image)
    blue = (9,42,66)
    white = (255,252,239)

    def text(word, x, y, size, color, weight=700):
        face = rubik(round(size*H),weight)
        # Pillow's basic layout engine takes these unpointed Hebrew runs in visual order.
        run = word[::-1]
        l,u,r,b = face.getbbox(run)
        draw.text((round(x*W-(l+r)*.5), round(y*H-(u+b)*.5)),run,font=face,fill=color)

    def pos(x,y,z):
        q = matrix @ [x,y,z,1.]
        return np.array([(.5+.5*q[0]/q[3])*W, (.5-.5*q[1]/q[3])*H])

    def circle(xy, r, col):
        x,y = xy
        draw.ellipse((x-r,y-r,x+r,y+r),fill=col)

    def appear(a,b):
        return ease((t-a)/(b-a))

    if .42<t<2.64:
        leave = appear(2.13,2.58)
        for i,line in enumerate(['משאבת','אינסולין']):
            p = appear(.42+i*.14,.98+i*.14)
            opacity = round(255*p*(1-leave))
            text(line,.769-.068*leave,.505+.126*i+.081*(1-p)+.059*leave,.134,
                 (blue if i==0 else (0,70,77))+(opacity,),760)
    if 6.15<t<9.84:
        a = appear(6.15,6.61)
        opacity = round(255*(1-appear(9.42,9.84)))
        anchor = pos(11.074,-.71,.069)
        elbow = anchor+np.array([.127*H, -.107*H])
        end = np.array([.689*W, elbow[1]])
        dot = anchor+(elbow-anchor)*min(1.,a*2)
        stroke = blue+(opacity,)
        draw.line([tuple(anchor),tuple(dot)],stroke,round(H*.005))
        if a>.5:
            draw.line([tuple(dot),tuple(elbow+(end-elbow)*(2*a-1))],stroke,round(H*.005))
        circle(anchor, .023*H*a, stroke)
        circle(anchor, .012*H*a, white+(opacity,))
        reveal = appear(6.39,6.78)
        if reveal>0:
            x,y = end
            width,height=.306*H,.133*H
            alpha = round(reveal*opacity)
            x += (1.-reveal)*H*.04
            draw.rounded_rectangle((x,y-height/2,x+width,y+height/2),H*.036,blue+(alpha,))
            text('קנולה',(x+width*.5)/W,y/H-.003,.088,white+(alpha,),615)
    if t>9.93:
        a = appear(9.93,10.47)
        alpha = int(a*255)
        color = white+(alpha,)
        # A small desk calendar turns from night to day.
        x,y = .795*W, H*(.319+.14*(1-a))
        def box(x0,y0,x1,y1,r,col):
            draw.rounded_rectangle((x+x0*H,y+y0*H,x+x1*H,y+y1*H),
                                   r*H,fill=col+(alpha,))
        box(-.126,-.106,.126,.119,.029,(18,59,77))
        box(-.126,-.116,.126,.104,.029,white)
        box(-.126,-.116,.126,-.038,.026,(239,86,61))
        box(-.126,-.066,.126,-.037,0,(239,86,61))
        for dx in [-.069,.069]:
            box(dx-.010,-.138,dx+.010,-.082,.01,blue)
        if t<10.96:
            circle((x,y+.032*H),.051*H,(15,71,96,alpha))
            circle((x+.019*H,y+.014*H),.046*H,white+(alpha,))
            circle((x+.04*H,y+.014*H),.007*H,(234,142,21,alpha))
        else:
            for angle in np.linspace(t*2,t*2+TAU,9):
                d = np.array([math.sin(angle),math.cos(angle)])*H
                sun = np.array([x,y+.032*H])
                draw.line([tuple(sun+d*.042),tuple(sun+d*.055)],(251,154,25,alpha),round(.006*H))
            circle(sun,.034*H,(255,168,24,alpha))
        turn = appear(10.78,11.18)
        if 0<turn<1:
            h=.135*math.cos(math.pi*turn)*(1-appear(11.04,11.18))
            box(-.123,min(h,0)-.036,.123,max(h,0)-.036,min(.015,abs(h)/2),(229,233,221))
        text('מחליפים',.795,.541+.12*(1-a),.088,color,650)
        text('כל כמה ימים',.795,.646+.12*(1-a),.094,color,735)
    return image.tobytes()


if opt.frames:
    for t in opt.frames:
        img = Image.frombytes('RGB',(W,H),render(t)).transpose(Image.Transpose.FLIP_TOP_BOTTOM)
        img.save(work/f'{t:g}.png')
        print('Still',t,flush=True)
else:
    # Keep the silent master outside the site so mixes can be revised independently.
    cmd = [opt.ffmpeg, '-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24',
           '-s',f'{W}x{H}','-framerate',str(FPS),'-i','-','-vf','vflip,scale=out_color_matrix=bt709',
           '-pix_fmt','yuv420p','-c:v','libx264','-crf','15','-preset','fast',
           '-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',
           str(work/'picture.mp4')]
    with sp.Popen(cmd,stdin=sp.PIPE) as encoder:
        for i in range(12*FPS):
            if i%FPS==0:
                print(f'Second {1+i//FPS} / 12', flush=True)
            encoder.stdin.write(render(i/FPS))
    if encoder.returncode:
        raise SystemExit(encoder.returncode)
