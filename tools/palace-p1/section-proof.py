from pathlib import Path
s=Path(__file__).with_name('native-proof.py').read_text().replace('palace-p2.html','palace-p3.html')
s=s.replace('def pose(u,d):','def pose(u,d,t):').replace('ex*u-sy*d','ex*(u+t)-sy*d').replace('sy*u+ex*d\n return','sy*(u+t)+ex*d\n return')
s=s.replace('[(0,6.2),(3.3,4.1),(-4.6,8.75)]','[(2.5,5.5,11.8),(-5,11,22),(-2.2,6.1,33.58)]').replace('coord=pose(u,d)','coord=pose(u,d,t)').replace('(u,d) in enumerate','(u,d,t) in enumerate').replace("if mode=='day' and i==2:continue","").replace('if i==2:continue','')
exec(s)
