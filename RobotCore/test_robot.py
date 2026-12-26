import unittest
from robot import Robot,PROFILES
class Checks(unittest.TestCase):
    def test_profiles(self):
        for rid in PROFILES:
            events=Robot(rid).command('happy')
            self.assertTrue(events)
            for e in events:
                self.assertEqual(e['robot'],rid)
                self.assertTrue(e['simulation'])
    def test_limits(self):
        a=Robot('asurada_001')
        for x in [-135,0,135]:
            self.assertEqual(a.command('yaw',x)[0]['payload']['yaw_deg'],x)
        for x in [-136,136,True,'0']:
            self.assertRaises(ValueError,a.command,'yaw',x)
    def test_unsupported(self):
        self.assertRaises(ValueError,Robot,'missing')
        self.assertRaises(ValueError,Robot('bobo_001').command,'yaw',30)
    def test_timeout(self):
        now=0
        a=Robot('momo_001',lambda:now)
        a.command('move',10)
        now=.29
        self.assertFalse(a.tick())
        now=.31
        self.assertEqual(a.tick()[0]['payload']['speed_pct'],0)
        self.assertFalse(a.tick())
    def test_stop(self):
        a=Robot('asurada_001')
        self.assertRaises(ValueError,a.command,'move',21)
        a.command('move',20)
        a.command('stop')
        self.assertEqual(a.speed,0)
        self.assertIsNone(a.deadline)
