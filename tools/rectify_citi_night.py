"""Rectify an interior panel from CC0 DvTor8303 April 17 2026 image (1).
This crops only the identified Citi broad facade interior, avoids roof/base and
partially cropped edges. Not a complete surveyed facade or true HDR emission.
"""
from PIL import Image
from pathlib import Path
import argparse,hashlib
ap=argparse.ArgumentParser();ap.add_argument('source',type=Path);ap.add_argument('output',type=Path);a=ap.parse_args()
assert hashlib.sha256(a.source.read_bytes()).hexdigest()=='ce60d155982685d5f2d2afe3bb3bd4c41f0fc129debe067d15d462da98454284'
im=Image.open(a.source).convert('RGB');scale=im.width/1200
# PIL QUAD order: top-left, bottom-left, bottom-right, top-right. Coordinates in 1200 px view.
quad=[1016,139,1057,513,1191,509,1149,134];quad=[q*scale for q in quad]
a.output.parent.mkdir(exist_ok=True,parents=True)
im.transform((512,1024),Image.Transform.QUAD,quad,Image.Resampling.BICUBIC).save(a.output,quality=95,subsampling=0)
