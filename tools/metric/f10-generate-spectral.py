"""Generate original periodic, band-limited height-gradient maps, no source pixels."""
from pathlib import Path
import numpy as np
from PIL import Image
import json,hashlib
N=512
BANDS=[
 {"id":"gravity","tileM":61.44,"minWavelengthM":1.20,"maxWavelengthM":9.0,"peakWavelengthM":3.10,"logBandwidth":.52,"directionRadians":.36,"directionalFloor":.29,"slopeRMS":.090,"seed":105197},
 {"id":"chop","tileM":18.37,"minWavelengthM":.22,"maxWavelengthM":2.30,"peakWavelengthM":.65,"logBandwidth":.58,"directionRadians":.18,"directionalFloor":.37,"slopeRMS":.160,"seed":238119},
 {"id":"capillary","tileM":4.93,"minWavelengthM":.055,"maxWavelengthM":.48,"peakWavelengthM":.14,"logBandwidth":.52,"directionRadians":.67,"directionalFloor":.55,"slopeRMS":.090,"seed":893411}
]
out=Path('f10-assets');out.mkdir(exist_ok=True)
report={'schema':1,'resolution':N,'encoding':'RG signed slopes = (channel*255-128)/240; B mean-square slope / .4; alpha 255; no color conversion','source':'Procedural spectral filtering of deterministic original Gaussian white-noise height fields. Not sampled source photograph, measured wind spectra or CFD.','bands':[]}
for b in BANDS:
 L=b['tileM'];rng=np.random.default_rng(b['seed']);n=rng.normal(size=(N,N));q=2*np.pi*np.fft.fftfreq(N,d=L/N);kx,kz=np.meshgrid(q,q);k=np.hypot(kx,kz);k0=2*np.pi/b['peakWavelengthM'];w=np.divide(2*np.pi,k,out=np.full_like(k,np.inf),where=k>0)
 angular=np.divide(kx*np.cos(b['directionRadians'])+kz*np.sin(b['directionRadians']),k,out=np.zeros_like(k),where=k>0)
 anis=(b['directionalFloor']+(1-b['directionalFloor'])*angular**2)**.65
 emin=2*np.pi/b['maxWavelengthM'];emax=2*np.pi/b['minWavelengthM']
 # cosine rolloffs rather than discontinuous band limits
 low=np.clip((k-emin)/(emin*.40),0,1);high=np.clip((emax-k)/(emax*.20),0,1)
 taper=np.sin(low*np.pi/2)**2*np.sin(high*np.pi/2)**2
 filt=np.exp(-.5*(np.log(np.maximum(k,1e-12)/k0)/b['logBandwidth'])**2) / np.maximum(k*k,1e-12)*anis*taper
 filt[0,0]=0
 hspec=np.fft.fft2(n)*filt;h=np.fft.ifft2(hspec).real
 dx=np.fft.ifft2(1j*kx*hspec).real;dz=np.fft.ifft2(1j*kz*hspec).real
 amp=b['slopeRMS']/np.sqrt(np.mean(dx*dx+dz*dz));dx*=amp;dz*=amp;h*=amp
 rgba=np.empty((N,N,4),np.uint8);rgba[:,:,0]=np.clip(np.rint(128+240*dx),0,255);rgba[:,:,1]=np.clip(np.rint(128+240*dz),0,255);rgba[:,:,2]=np.clip(np.rint((dx*dx+dz*dz)*255/.4),0,255);rgba[:,:,3]=255
 p=out/(b['id']+'.png');Image.fromarray(rgba,'RGBA').save(p,optimize=True)
 ddx=(rgba[:,:,0].astype('float64')-128)/240;ddz=(rgba[:,:,1].astype('float64')-128)/240
 report['bands'].append({**b,'filename':p.name,'nonzeroSpectralModes':int(np.count_nonzero(filt>1e-9)),'trueSlopeRMS':float(np.sqrt(np.mean(dx*dx+dz*dz))),'decodedSlopeRMS':float(np.sqrt(np.mean(ddx*ddx+ddz*ddz))),'heightRMSm':float(h.std()),'peakHeightP98m':float(np.quantile(np.abs(h),.98)),'decodedQuantizationRMSE':float(np.sqrt(np.mean((dx-ddx)**2+(dz-ddz)**2))),'clippedSlopeTexels':int(np.count_nonzero((np.abs(dx)>.529)|(np.abs(dz)>.529))),'meanDecodedSlope':[float(ddx.mean()),float(ddz.mean())],'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
Path('reference/f10-spectral-map-pins.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
