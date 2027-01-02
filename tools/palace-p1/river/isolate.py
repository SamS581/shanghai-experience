"""Secondary night control without the bloom pass to isolate bloom spill."""
from pathlib import Path
s=Path(__file__).with_name('review.py').read_text()
s=s[:s.index("('night','south'")]+"]:\n"+s[s.index('  for state'):]
s=s.replace("const v=r.drawPose(e,s,h,bearing,pitch,mode,fov,4.2)","""const passes=r.composer.passes.filter(p=>p.renderTargetBright)
     if(!passes.length)throw Error('Bloom pass missing')
     for(const p of passes){p.enabled=false;p.render=()=>{}}
     const v=r.drawPose(e,s,h,bearing,pitch,mode,fov,4.2)""")
exec(s)
