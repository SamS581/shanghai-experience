"""Boundary and failure tests for the live route gate."""
import unittest
from .phase0 import defects, IDS, MIB, transfer_ok


class Gates(unittest.TestCase):
    def setUp(self):
        allocation = dict(bytes=300*MIB, textures=1,
                          formats={'RGBA8': dict(bytes=300*MIB, imagesByMip={'0': 1})})
        self.m = dict(resolution=[1280,720], mood='Night', eye=1.65, issues=[], glError=0,
                      calls=250, triangles=1000000, before=allocation, after=allocation,
                      passes=[dict(name='canvas', calls=150, triangles=500000),
                              dict(name='shadow', calls=100, triangles=500000)],
                      three=dict(calls=250, triangles=1000000),
                      landmarks=[dict(id=i,name=i,onScreen=True,error=[.5,.5]) for i in IDS])

    def check(self, hero='bund'):
        return defects(self.m, hero, 'Night')

    def test_boundaries(self):
        self.assertEqual([], self.check())
        self.assertIn('triangles', self.check('arcade'))
        self.m.update(calls=251,triangles=1000001,eye=1.655)
        self.m['after']['bytes']+=1
        self.assertTrue({'calls','triangles','counter calls','counter triangles',
                         'after textures','support'} <= set(self.check()))

    def test_missing(self):
        self.m.update(landmarks=[],glError=1280,passes=[],issues=['unknown format'])
        self.assertTrue({'coverage','WebGL/accounting','canvas'} <= set(self.check()))
        del self.m['before']
        with self.assertRaises(KeyError):
            self.check()

    def test_angular(self):
        l=self.m['landmarks'][0]
        for error in ([.501,0],[0,.501],[0,float('nan')]):
            l['error']=error
            self.assertIn(l['id'],self.check())
        l.update(error=[0,0],onScreen=False)
        self.assertIn(l['id'],self.check())

    def test_transfer(self):
        rows=[dict(path='?review',bytes=1000),dict(path='tour.js',bytes=12*MIB-1000)]
        self.assertTrue(transfer_ok(rows))
        self.assertFalse(transfer_ok(rows[:1]))
        for invalid in (None,0,12*MIB):
            rows[1]['bytes']=invalid
            self.assertFalse(transfer_ok(rows))

    def test_mode_parity_and_fail_closed(self):
        from .phase0 import assess, VIEWS, MOODS
        from copy import deepcopy
        frames=[]
        report=dict(cold=[dict(path='?review',bytes=1000),dict(path='tour.js',bytes=12*MIB)],
                    errors=[],initialBytes=12*MIB+1000,frames=frames)
        for d,mood in MOODS.items():
            for hero,(_,poses) in VIEWS.items():
                for j,pose in enumerate(poses,1):
                    m=deepcopy(self.m)
                    m.update(name=f'{hero}-{j}-{d}',pose=pose,mood=mood,position=[0,1.65,j],
                             transfer=report['cold'])
                    for l in m['landmarks']:
                        l.update(pixel=[60,70],measured=[90,12],expected=[89.5,11.5])
                    m['failures']=defects(m,hero,mood)
                    frames.append(m)
        dev=assess(report,'development')
        release=assess(report,'release')
        self.assertEqual((dev['exitCode'],release['exitCode']),(0,1))
        self.assertEqual(dev['releaseDefects'],release['releaseDefects'])
        self.assertIn('initial',dev['releaseDefects'])
        for kind,value in [('eye',None),('issues',['format']),('passes',[]),('glError',1280)]:
            broken=deepcopy(report)
            broken['frames'][0][kind]=value
            for mode in ['development','release']:
                self.assertTrue(assess(broken,mode)['errors'])
        report['cold'][1]['bytes']=0
        self.assertTrue(assess(report,'development')['errors'])

    def test_verdict_writer_resolves_at_run_time(self):
        import inspect
        from .phase0 import run, finish
        # The full CI sweep must call the verdict writer, never a CDP callback.
        self.assertIs(inspect.getclosurevars(run).globals['finish'],finish)
