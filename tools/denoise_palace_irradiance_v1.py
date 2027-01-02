"""Conservative source-surface-aware denoising of actual Blender light maps.
Not an image-space facade blur: every sample is tied to native triangle UV2,
material, interpolated position and normal; alpha validity stays exact.
"""
import argparse, hashlib, json
from pathlib import Path
import numpy as np
from scipy import ndimage
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def adjacent_slice(n,k):
    return (slice(0,n-k),slice(k,n)) if k>=0 else (slice(-k,n),slice(0,n+k))
def filter_surface(raw,owner,xyz,norm,role,radius=4,sigma_x=.24,sigma_z=.105,sigma_depth=.035):
    H,W=owner.shape;valid=(owner>0)&(raw[:,:,3]>.5)
    # Two explicitly bounded, geometry-aware passes. World-space support
    # rejects disconnected UV charts and both material and relief boundaries.
    field=raw[:,:,:3].copy();counts=[]
    for axis in (1,0):
        accum=field.copy();weight=np.ones((H,W),np.float32)
        for k in range(-radius,radius+1):
            if k==0:continue
            u,v=adjacent_slice(W if axis else H,k)
            a=(slice(None),u) if axis else (u,slice(None))
            b=(slice(None),v) if axis else (v,slice(None))
            choose=valid[a]&valid[b]&(role[a]==role[b])
            aa=xyz[a];bb=xyz[b]
            dx=(aa[:,:,0]-bb[:,:,0])/sigma_x
            dy=(aa[:,:,1]-bb[:,:,1])/sigma_depth
            dz=(aa[:,:,2]-bb[:,:,2])/sigma_z
            d2=dx*dx+dy*dy+dz*dz
            dot=np.einsum('ijk,ijk->ij',norm[a],norm[b])
            choose&=(d2<=9)&(dot>.975)
            w=np.exp(-.5*d2-.5*(k/(radius*.68))**2).astype('f4')*choose
            accum[a]+=w[:,:,None]*field[b];weight[a]+=w
        field=accum/weight[:,:,None]
        counts.append({'axis':axis,'supportPixels':int((valid&(weight>1.1)).sum()),'meanTotalWeight':float(weight[valid].mean())})
    result=raw.copy();result[:,:,:3][valid]=field[valid]
    # Blender extends radiance two texels past chart edges. Only an existing
    # valid margin sample may inherit a nearby actually rasterized interior;
    # nearest interior must be within 2.01 texels. Raw alpha is not expanded.
    distance,indices=ndimage.distance_transform_edt(~valid,return_indices=True)
    margin=(raw[:,:,3]>.5)&~valid&(distance<=2.01)
    # If equally close to two labels, fail closed. Adjacent interior roles and
    # positions must agree with nearest chart's local surface to copy margin.
    ni,nj=indices;nearrole=role[ni,nj];nearxyz=xyz[ni,nj];nearnorm=norm[ni,nj]
    suspect=np.zeros((H,W),bool)
    for axis in (1,0):
        for k in (-1,1):
            u,v=adjacent_slice(W if axis else H,k)
            a=(slice(None),u) if axis else (u,slice(None));b=(slice(None),v) if axis else (v,slice(None))
            delta=nearxyz[a]-nearxyz[b]
            suspect[a]|=(np.abs(distance[a]-distance[b])<1.01)&((nearrole[a]!=nearrole[b])|(np.linalg.norm(delta,axis=2)>.35)|(np.einsum('ijk,ijk->ij',nearnorm[a],nearnorm[b])<.95))
    margin&=~suspect
    result[:,:,:3][margin]=field[ni[margin],nj[margin]]
    assert np.array_equal(result[:,:,3],raw[:,:,3]) and np.isfinite(result).all()
    return result,{'passes':counts,'interiorPixels':int(valid.sum()),'definedMarginPixelsReplaced':int(margin.sum()),'rawValid':int((raw[:,:,3]>.5).sum())}
def surface_arrays(src,uv,H,W):
    raw=json.loads((src/'native-source.json').read_text())
    p=[];n=[];r=[]
    for i,m in enumerate(raw['target']):
        for k,output in [('Position',p),('Normal',n)]:
            f=src/m['local'+k+'File'];assert sha(f)==m['local'+k+'SHA256'];output.append(np.fromfile(f,'<f4').reshape(-1,3,3))
        r.append(np.full(m['triangles'],i+1,np.int16))
    p=np.concatenate(p);n=np.concatenate(n);r=np.concatenate(r)
    owner=np.zeros((H,W),np.int32);xyz=np.zeros((H,W,3),np.float32);norm=xyz.copy();role=np.zeros((H,W),np.int16)
    overlaps=0
    for i,f in enumerate(uv):
        pix=f*np.array([W,H]);lo=np.maximum(0,np.floor(pix.min(axis=0)).astype(int));hi=np.minimum([W-1,H-1],np.ceil(pix.max(axis=0)).astype(int))
        x,y=np.meshgrid(np.arange(lo[0],hi[0]+1)+.5,np.arange(lo[1],hi[1]+1)+.5)
        c,b,a=pix;den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
        if abs(den)<1e-14:raise RuntimeError('collapsed UV')
        u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/den
        v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/den
        mask=(u>1e-5)&(v>1e-5)&(u+v<1-1e-5)
        if not mask.any():continue
        sl=(slice(lo[1],hi[1]+1),slice(lo[0],hi[0]+1))
        overlaps+=int((owner[sl][mask]!=0).sum());owner[sl][mask]=i+1;role[sl][mask]=r[i]
        w=np.stack((1-u-v,v,u),axis=-1)[mask]
        # a=UV corner2, b=1, c=0. u multiplies a, v multiplies b.
        xyz[sl][mask]=w@p[i];nn=w@n[i];nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-8);norm[sl][mask]=nn
    assert overlaps==0
    return owner,xyz,norm,role
def main():
    a=argparse.ArgumentParser();a.add_argument('source',type=Path);a.add_argument('out',type=Path);a.add_argument('--radius',type=int,default=5);a.add_argument('--sigma-x',type=float,default=.24);a.add_argument('--sigma-z',type=float,default=.105);a.add_argument('--sigma-depth',type=float,default=.035);args=a.parse_args();d=args.source;out=args.out;out.mkdir(parents=True,exist_ok=True)
    rep=json.loads((d/'bake-report.json').read_text());unwrap=json.loads((d/'unwrap-report.json').read_text());assert sha(d/'irradiance-linear.npy')==rep['rawSHA256'] and sha(d/'light-uv.f32')==unwrap['uvFloatSHA256']
    raw=np.load(d/'irradiance-linear.npy');H,W=raw.shape[:2];uv=np.fromfile(d/'light-uv.f32','<f4').reshape(-1,3,2)
    arr=surface_arrays(d,uv,H,W);print('rasterized interior',int((arr[0]>0).sum()),flush=True)
    result,report=filter_surface(raw,*arr,radius=args.radius,sigma_x=args.sigma_x,sigma_z=args.sigma_z,sigma_depth=args.sigma_depth)
    np.save(out/'irradiance-linear.npy',result)
    for f in ('native-source.json','unwrap-report.json','light-uv.f32','light-uv.u16','occluders.pos'):
        (out/f).write_bytes((d/f).read_bytes())
    for m in json.loads((d/'native-source.json').read_text())['target']:
        for k in ('localPositionFile','localNormalFile'):(out/m[k]).write_bytes((d/m[k]).read_bytes())
    mask=raw[:,:,3]>.5;delta=np.abs(result[:,:,:3]-raw[:,:,:3])[mask]
    report.update({'inputRawSHA256':rep['rawSHA256'],'outputRawSHA256':sha(out/'irradiance-linear.npy'),'alphaExact':True,'radiusTexel':args.radius,'sigmaWorldM':[args.sigma_x,args.sigma_depth,args.sigma_z],'inputRGBMean':raw[:,:,:3][mask].mean(axis=0).tolist(),'outputRGBMean':result[:,:,:3][mask].mean(axis=0).tolist(),'absDeltaP50P90P99':np.percentile(delta,[50,90,99]).tolist(),'limit':'Source-space spatial estimate; no additional measured light, preserve alpha and use bounded shader trial.'})
    (out/'denoise-report.json').write_text(json.dumps(report,indent=2))
    rep.update({'rigVersion':rep['rigVersion']+'-surface-denoised','rawSHA256':sha(out/'irradiance-linear.npy'),'inputRawSHA256':report['inputRawSHA256'],'rgbMax':float(result[:,:,:3][mask].max()),'denoise':report})
    (out/'bake-report.json').write_text(json.dumps(rep,indent=2));print(json.dumps(report,indent=2))
if __name__=='__main__':main()
