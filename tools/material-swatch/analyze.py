"""Verify actual framebuffer calibration and emit reproducible summary."""
import argparse,json,math
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('report',type=Path);p.add_argument('summary',type=Path);a=p.parse_args()
r=json.loads(a.report.read_text());c=r['cases'];d={x['case']:x for x in c}
assert r['revision']=='188' and r['context']['webgl2'] and r['context']['agxSupported']
assert len(c)==len(d)==40 and not any(r['browser'][k] for k in ['errors','failed','external'])
maxRaw=max(abs(a-b) for x in c for a,b in zip(x['linearFogged'],x['expectedLinearFogged']))
maxOut=max(abs(a-b) for x in c for a,b in zip(x['outputs']['composerACES'],x['expectedComposerACES']))
maxDirect=max(abs(a-b) for x in c for a,b in zip(x['outputs']['directACES'],x['expectedDirectACES']))
assert maxRaw<.001 and maxOut<1.01 and maxDirect<1.01
anchor=d['native_source_anchor_basic_50_clear']['outputs']['composerACES'];assert anchor==[80,94,101]
v93=d['mirae_v93_985_fog']['outputs'];halo=d['mirae_v93_985_bright_sky_neighbor']['outputs']
assert max(abs(a-b) for a,b in zip(v93['composerACES'],[80,94,101]))<=2
assert v93['composerACES']==halo['composerACES']
assert max(abs(a-b) for a,b in zip(v93['composerACES'],halo['composerBloomACES']))>=100
def lin(x):x=x/255;return x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4
sky=[195,207,217];skyLin=list(map(lin,sky));lum=sum(q*w for q,w in zip(skyLin,[.2126,.7152,.0722]))
summary={'revision':188,'actualCases':len(c),'maxLinearFogError':maxRaw,'maxDirectACESCodeError':maxDirect,'maxComposerACESCodeError':maxOut,'sourceRGB':anchor,'sourceClearACES':anchor,'sourceClearAgX':d['native_source_anchor_basic_50_clear']['outputs']['composerAgX'],'source985mFog':d['native_source_anchor_emissive_985_fog']['outputs'],'v93At985mWithFog':v93,'v93At985mWithControlledBrightNeighbor':halo,'sourceAt985mWithControlledBrightNeighbor':d['native_source_anchor_985_bright_sky_neighbor']['outputs'],'brightNeighborLinearRGB':[1.5,1.8,2],'actualAuthoredBrightSkySRGB':sky,'actualAuthoredBrightSkyLinear':skyLin,'actualAuthoredBrightSkyLuminance':lum,'previewBloomThreshold':.52,'sourceDisjointComparison':'Source target [80,94,101] original native measured day median; [72,86,100] comparison DvTor day excluded from V9.3 calibration, included here only as mathematical anchor test.','iblRoomDiagnostic':{x['case']:x['outputs']['composerACES'] for x in c if x['kind']=='standard' and x['metalness']==1},'brightNeon':d['bright_neon_emissive_50_clear']['outputs'],'brightCyan':d['bright_cyan_emissive_985_fog']['outputs'],'judgement':'ACES/FogExp2 implementation mathematically validated in isolated current pipeline. Non-selective preview bloom can wash dark isolated panes against a controlled bright neighbor; existing actual brightest authored daytime sky can exceed bloom threshold. Full city impact still needs separate matched render. AgX is available but changes source-calibrated colors and requires independent material/exposure calibration. RoomEnvironment is synthetic IBL diagnostic, not Shanghai HDR. No selected facade or city renderer changed.'}
a.summary.write_text(json.dumps(summary,indent=2)+'\n');print(json.dumps(summary,indent=2))
