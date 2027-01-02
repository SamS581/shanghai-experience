#!/usr/bin/env python3
"""Numerical reference appearance only; never returns or writes photo pixels."""
import argparse,hashlib,json
from pathlib import Path
from PIL import Image
import numpy as np
p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('output',type=Path);a=p.parse_args()
sha=hashlib.sha256(a.source.read_bytes()).hexdigest();assert sha=='93b18d4e311d56a751faa88a65dd770767fa6eca14f472516ea54eb5ca2db812'
im=np.asarray(Image.open(a.source).convert('RGB').resize((1500,1000),Image.Resampling.BICUBIC))
boxes={'nearby_sky':(1150,155,1190,520),'outer_center':(1223,270,1246,310),'outer_left':(1205,270,1214,310),'outer_right':(1259,270,1267,309),'lit_floor':(1208,318,1257,322),'crown':(1210,156,1251,181),'outer_mid':(1220,355,1248,385),'outer_top':(1215,235,1250,264)}
out={'source':'Lloyd Tudor, Pudong skyline at dusk, 2024-02-10; CC BY-SA 4.0, statistics only, no pixels embedded','url':'https://commons.wikimedia.org/wiki/File:Pudong_skyline_at_dusk.jpg','sha256':sha,'normalizedImageDimensions':[1500,1000],'scope':'Manual approximate interior appearance boxes, uncalibrated photo exposure and pose; not measured BRDF/absolute luminance, not a held-out geometry validation.','samples':{}}
for k,box in boxes.items():
 x,y,X,Y=box;z=im[y:Y,x:X].reshape(-1,3)
 out['samples'][k]={'box':box,'medianRGB':np.median(z,axis=0).tolist(),'p10RGB':np.percentile(z,10,axis=0).tolist(),'p90RGB':np.percentile(z,90,axis=0).tolist()}
a.output.write_text(json.dumps(out,indent=2)+'\n')
