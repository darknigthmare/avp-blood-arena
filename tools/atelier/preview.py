"""Aperçu : python preview.py module silhouette [corps|tete|dos ...]"""
import sys, importlib, time, os, pickle
from char import *
import bpy
from mathutils import Vector
TEX = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../nexus/models/tex'); OUT = os.environ.get('VUES', 'vues')
lin = lambda h: tuple(((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 if int(h[i:i + 2], 16) > 10 else int(h[i:i + 2], 16) / 255 / 12.92 for i in (1, 3, 5))
def scene(s, l, res=(620, 860)):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.use_denoising = True; sc.render.threads_mode = 'FIXED'; sc.render.threads = 3; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.22, .26, .32, 1)
    for p, e, z, c in [((2.4, -3.2, 3.6), 260, 1.4, (1, .95, .88)), ((-3, -1.5, 2), 90, 2, (.55, .75, 1)), ((.5, 3.5, 3), 260, 2, (1, 1, 1))]:
        L = bpy.data.lights.new('l', 'AREA'); L.energy = e; L.size = z; L.color = c; o = bpy.data.objects.new('l', L); o.location = p; o.rotation_euler = (Vector((0, 0, 1.1)) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o)
    fl = l['lay'][l['F'][:, 0]]; pf = l['pal'][l['F'][:, 0]]; conv = lambda V: np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1)
    for a, b in sorted(set(zip(fl.tolist(), pf.tolist()))):
        F = l['F'][(fl == a) & (pf == b)]; u, inv = np.unique(F, return_inverse=True); o = sdf._bm(conv(l['V'][u]), inv.reshape(-1, 3), l['UV'][F].reshape(-1, 2)); m = o.data; m.shade_smooth(); m.normals_split_custom_set_from_vertices(conv(l['N'][u]).tolist()); c, ro, me, em, ir, k = s.pal[b]; q = m.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); q.data.foreach_set('color', np.repeat(l['ao'][u][:, None], 4, 1).astype(np.float32).ravel())
        M = bpy.data.materials.new('m'); M.use_nodes = True; T = M.node_tree; P = T.nodes['Principled BSDF']; P.inputs['Roughness'].default_value = ro; P.inputs['Metallic'].default_value = me; col = (*lin(c), 1); new, L = T.nodes.new, T.links.new
        if em: P.inputs['Emission Color'].default_value = col; P.inputs['Emission Strength'].default_value = em * 3
        x = new('ShaderNodeVertexColor'); x.layer_name = 'ao'; mx = new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; mx.inputs[6].default_value = col; L(x.outputs[0], mx.inputs[7]); out = mx.outputs[2]
        if a < 255:
            n = s.layers[a]; i = new('ShaderNodeTexImage'); i.image = bpy.data.images.load(f'{TEX}/{n}_a.webp'); g = new('ShaderNodeMix'); g.data_type = 'RGBA'; g.blend_type = 'MULTIPLY'; g.inputs[0].default_value = 1; L(out, g.inputs[6]); L(i.outputs[0], g.inputs[7]); d = new('ShaderNodeVectorMath'); d.operation = 'SCALE'; d.inputs[3].default_value = 2; L(g.outputs[2], d.inputs[0]); out = d.outputs[0]
            if n in ('trim', 'hair_a', 'hair_b', 'net'): L(i.outputs[1], P.inputs['Alpha'])
            if os.path.exists(f'{TEX}/{n}_n.webp'): i = new('ShaderNodeTexImage'); i.image = bpy.data.images.load(f'{TEX}/{n}_n.webp'); i.image.colorspace_settings.name = 'Non-Color'; se = new('ShaderNodeSeparateColor'); L(i.outputs[0], se.inputs[0]); co = new('ShaderNodeCombineColor'); L(se.outputs[0], co.inputs[0]); L(se.outputs[1], co.inputs[1]); co.inputs[2].default_value = .93; nm = new('ShaderNodeNormalMap'); L(co.outputs[0], nm.inputs[1]); L(nm.outputs[0], P.inputs['Normal'])
        L(out, P.inputs['Base Color']); m.materials.append(M)
    sc.render.resolution_x, sc.render.resolution_y = res; return sc
def cam(sc, p, t, lens, f, n=20): c = bpy.data.cameras.new('c'); c.lens = lens; o = bpy.data.objects.new('c', c); g = lambda v: Vector((v[0], -v[2], v[1])); o.location = g(p); o.rotation_euler = (g(t) - g(p)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o); sc.camera = o; sc.cycles.samples = n; sc.render.filepath = f; 
def views(s, names, lod=0, tag=''):
    os.makedirs(OUT, exist_ok=True); h = s.L[0]['V'][:, 1].max(); sc = scene(s, s.L[lod]); w = getattr(s, 'w', {}); e = w.get('head', (0, h * .88, 0)); R = []
    for n in names:
        p = {'corps': ((1.3, h * .62, 3.5), (0, h * .5, 0), 52), 'tete': ((.36, e[1] + .10, .95), (0, e[1] + .06, 0), 62), 'dos': ((-1.6, h * .75, -3.4), (0, h * .5, 0), 52), 'buste': ((.55, e[1] - .02, 1.75), (0, e[1] - .2, 0), 60), 'profil': ((1.1, e[1] + .08, .1), (0, e[1] + .06, 0), 62), 'pied': ((.7, .5, 1.1), (.1, .15, 0), 50), 'cote': ((3.9, h * .6, .4), (0, h * .5, 0), 52)}[n]; f = f'{OUT}/{s.name}{tag}_{n}.png'; cam(sc, *p, f)
        with quiet(): bpy.ops.render.render(write_still=True)
        R.append(f)
    return R
def strip(F, out):
    from PIL import Image
    I = [Image.open(f).convert('RGB') for f in F]; W = Image.new('RGB', (sum(i.width for i in I), I[0].height)); x = 0
    for i in I: W.paste(i, (x, 0)); x += i.width
    W.save(out)
if __name__ == '__main__':
    t = time.time(); mod, look, *v = sys.argv[1:]; s = importlib.import_module(mod).LOOKS[look](); print('pièces', round(time.time() - t, 1), 's'); s.build(); print('niveaux', round(time.time() - t, 1)); s.save(OUT + '/..' + '/nex'); strip(views(s, v or ['corps', 'buste', 'dos']), f'{OUT}/{look}.png'); print('fini', round(time.time() - t, 1))
