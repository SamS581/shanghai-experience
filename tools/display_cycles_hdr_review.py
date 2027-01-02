"""Blender background color-managed display of same source linear EXRs.
Use --factory-startup and no render. Match diagnostic Cycles AgX EV+2.4.
"""
import bpy,sys
from pathlib import Path
a=sys.argv[sys.argv.index('--')+1:]
if len(a)!=1:raise ValueError('Usage: blender -b --factory-startup -t 1 --python this.py -- DIRECTORY')
p=Path(a[0]);s=bpy.context.scene
s.view_settings.view_transform='AgX';s.view_settings.look='None';s.view_settings.exposure=2.4;s.view_settings.gamma=1
s.render.image_settings.file_format='PNG';s.render.image_settings.color_depth='8';s.render.image_settings.color_mode='RGB'
for n in ('raw','color','features'):
 im=bpy.data.images.load(str(p/(n+'.exr')),check_existing=False)
 if im.colorspace_settings.name!='Linear Rec.709':raise ValueError('Input should be scene-linear Rec.709')
 im.save_render(str(p/(n+'.png')),scene=s);bpy.data.images.remove(im)
