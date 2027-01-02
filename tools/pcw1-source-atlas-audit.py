"""Actual existing CC0 source atlas numeric/material swatch proof.
No site pixels copied to output; source reference readouts used only as numeric
class priors. Not physically calibrated, no live renderer simulation."""
import json,numpy as np
from PIL import Image,ImageDraw
from pathlib import Path
L=np.array([.2126,.7152,.0722]);data=json.load(open('reference/palace-survey-cream-warm-v1.json'))
T=np.array(data['relativeChromaticityTransfer']);G=np.array(data['graniteApparentWhiteBalanceTransfer'])
def lin(p):return np.where(p<=.04045,p/12.92,((p+.055)/1.055)**2.4)
def srgb(a):return np.round(np.clip(np.where(a<=.0031308,12.92*a,1.055*np.maximum(a,0)**(1/2.4)-.055),0,1)*255).astype(np.uint8)
def tint(c):
 q=T*G**c;return q/(q@L)
def color(a,comp=0,e=.56,strength=1,v79=.85):
 y=a@L;t=a*tint(comp);qy=t@L;norm=t*(y/np.maximum(qy,1e-8))[...,None];s=a*(1-strength)+norm*strength
 ex=.62+strength*(e-.62);f=1+v79*(np.clip(.34338046*np.maximum(.02,y/.34338046)**ex/np.maximum(y,1e-8),.68,1.85)-1)
 return s*f[...,None],s
p=np.array(Image.open('palace-brick-v1-assets/palace-brick-color.webp').convert('RGB'))/255;a=lin(p)
n=np.array(Image.open('palace-brick-v1-assets/palace-brick-normal.webp').convert('RGB'))/255;normalxy=n[:,:,:2]*2-1
oldScale=.53*(1-.85*(1-.72));newScale=.53*(1-.85*(1-.62))
old,_=color(a,strength=0)
states=[('V79 baseline',0,0),('PCW1 source-relative',0,1),('PCW1 day compensation 0.50',.5,1),('PCW1 strong review 0.75',.75,1)]
out=[]
for name,comp,s in states:
 b,t=color(a,comp=comp,strength=s);Y=b@L;q=np.percentile(Y,[10,50,90]);err=np.max(np.abs(t@L-a@L))
 out.append({'name':name,'compensation':comp,'strength':s,'linearTint':tint(comp).tolist(),'P10P90':float(q[0]/q[2]),'medianLuma':float(q[1]),'medianLinearRGB':np.median(b,axis=(0,1)).tolist(),'medianSRGB':np.median(srgb(b),axis=(0,1)).tolist(),'tintLumaMaxError':float(err),'minReflectance':float(b.min()),'maxReflectance':float(b.max()),'exceeds1':int((b>1).sum()),'normalXYRMS':float(np.sqrt(np.mean((normalxy*(oldScale if s==0 else newScale))**2)))})
 print(out[-1])
# Source atlas color proof; crop 460x320 native pixel patch, no photograph.
W=460;H=320;img=Image.new('RGB',(W*2+30,(H+44)*2+25),(238,235,230));d=ImageDraw.Draw(img)
for i,(name,comp,s) in enumerate(states):
 b,_=color(a,comp=comp,strength=s);rgb=srgb(b[180:180+H,200:200+W]);x=10+(i%2)*(W+10);y=10+(i//2)*(H+44)
 d.text((x,y),name,fill=(32,33,35));img.paste(Image.fromarray(rgb),(x,y+20));d.text((x,y+H+24),'P10/P90 %.3f; mean hue adjusted in linear light'%out[i]['P10P90'],fill=(32,33,35))
d.text((9,img.height-15),'Existing CC0 metric atlas only. Material response proof, not an actual rendered view or calibrated reflectance.',fill=(32,33,35));img.save('pcw1-material-atlas-proof.png')
# Apparent color chips / approximate post-colormetric direction, not actual shader result
source=data['sourceSummary'];render=data['actualSummary'];out2=Image.new('RGB',(760,300),(242,238,233));d=ImageDraw.Draw(out2)
chips=[('Source N11 cream',source['creamMedianSRGB']),('Source N11 granite',source['graniteMedianSRGB']),('Actual V79 cream',render['creamMedianSRGB']),('Actual V79 granite',render['graniteMedianSRGB'])]
x0=lin(np.array(render['creamMedianSRGB'])/255)
for name,c in [('Relative only',0),('Day default',.5),('Strong review',.75)]:
 t=x0*tint(c);t=t*(x0@L)/max(t@L,1e-8);chips.append((name,srgb(t).tolist()))
for i,(name,c) in enumerate(chips):
 x=13+(i%4)*187;y=12+(i//4)*120
 d.text((x,y),name,fill=(25,25,25));d.rectangle((x,y+20,x+172,y+90),fill=tuple(np.round(c).astype(int)));d.text((x,y+93),str(tuple(int(v) for v in np.round(c))),fill=(25,25,25))
d.text((13,260),'Approximate encoded class-chip chromatic direction only; source/render cameras and exposure unmatched.',fill=(32,32,32))
d.text((13,277),'Day/strong chips do NOT represent actual WebGL output or measured stone reflectance.',fill=(32,32,32));out2.save('pcw1-relative-chroma-proof.png')
json.dump({'atlasStates':out,'normalSourceScaleV79':oldScale,'normalSourceScalePCW1':newScale,'limits':'Native atlas samples; no clipping/negative colors, exact tint luminance preservation to float roundoff; normal RMS is encoded normal-map amplitude, not measured physical relief.'},open('pcw1-atlas-audit.json','w'),indent=2)
