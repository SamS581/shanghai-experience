import unittest
from check_act34_release_budget import evaluate
class BudgetTests(unittest.TestCase):
    def setUp(self):
        self.r={'scope':'all','nativeOnly':False,'frames':[{'view':{'name':'nanjingStart','mode':'dusk','triangles':1_000_000,'calls':250}}], 'errors':[],'failed':[],'external':[],'httpTransferDeclaredBytes':12*1024**2,'resourceBudget':{'estimatedReferencedTextureBytes':300*1024**2}}
        self.r['frames'] += [{'view':{'name':'nanjingMid','mode':m,'triangles':800000,'calls':200}} for m in ('dusk','day')]
    def test_budget_eligible_is_not_release(self):
        g=evaluate(self.r); self.assertTrue(g['eligibleForHardwareAndVisualReview']); self.assertFalse(g['qualifiedForRelease'])
    def test_scope_missing_errors(self):
        self.r['nativeOnly']=True; self.r.pop('errors'); self.assertFalse(evaluate(self.r)['eligibleForHardwareAndVisualReview'])
    def test_frame_maxima(self):
        self.r['frames'].append({'view':{'triangles':1_000_001,'calls':251}}); self.assertEqual(sum(x['status']=='over budget' for x in evaluate(self.r)['issues']),2)
    def test_missing_nonfinite_and_transfer(self):
        self.r['frames'][0]['view']['calls']=float('nan');self.r.pop('resourceBudget');self.r['httpTransferDeclaredBytes']=12*1024**2+1; self.assertEqual(len(evaluate(self.r)['issues']),3)
if __name__=='__main__': unittest.main()
