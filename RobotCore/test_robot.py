# robot.py 的單元測試，使用模擬資料。
import unittest
from robot import Robot,PROFILES
class Checks(unittest.TestCase):
    # 每款機型都有開心反應，而且事件都標記為模擬。
    def test_profiles(self):
        for rid in PROFILES:
            events=Robot(rid).command('happy')
            self.assertTrue(events)
            for e in events:
                self.assertEqual(e['robot'],rid)
                self.assertTrue(e['simulation'])
    # 轉頭只接受正負 135 度內的整數。
    def test_limits(self):
        a=Robot('asurada_001')
        for x in [-135,0,135]:
            self.assertEqual(a.command('yaw',x)[0]['payload']['yaw_deg'],x)
        for x in [-136,136,True,'0']:
            self.assertRaises(ValueError,a.command,'yaw',x)
    # 未知的機型和不支援的動作都要報錯。
    def test_unsupported(self):
        self.assertRaises(ValueError,Robot,'missing')
        self.assertRaises(ValueError,Robot('bobo_001').command,'yaw',30)
    # 移動 0.3 秒後自動停止，而且只停一次。now 是假時鐘。
    def test_timeout(self):
        now=0
        a=Robot('momo_001',lambda:now)
        a.command('move',10)
        now=.29
        self.assertFalse(a.tick())
        now=.31
        self.assertEqual(a.tick()[0]['payload']['speed_pct'],0)
        self.assertFalse(a.tick())
    # 速度超出範圍要報錯，停止後速度和到期時間都清除。
    def test_stop(self):
        a=Robot('asurada_001')
        self.assertRaises(ValueError,a.command,'move',21)
        a.command('move',20)
        a.command('stop')
        self.assertEqual(a.speed,0)
        self.assertIsNone(a.deadline)
