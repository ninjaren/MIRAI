# 四款機器人的離線模擬器，只產生事件，不連接任何硬體。直接執行會列出每款的開心反應。
"""Offline simulator. Does not connect to any hardware."""
import json, uuid
from pathlib import Path
from time import monotonic
# 各機型的能力設定，內容來自同資料夾的 robots.json。
PROFILES=json.loads(Path(__file__).with_name('robots.json').read_text(encoding='utf8'))

# 一台模擬的機器人。clock 可以換成假時鐘，方便測試逾時。
class Robot:
    def __init__(self, rid, clock=monotonic):
        if rid not in PROFILES:
            raise ValueError('unknown robot')
        self.rid, self.profile, self.clock = rid, PROFILES[rid], clock
        # 移動指令的到期時間，None 代表目前沒有在移動。
        self.deadline=None
        self.speed=0

    # 產生一筆事件。機型沒有的模組會直接拒絕。simulation 標記這不是真實硬體的資料。
    def event(self, module, data):
        if module not in self.profile['modules']:
            raise ValueError('unsupported module')
        return dict(v=1, robot=self.rid, module=module, payload=data,
                    id=uuid.uuid4().hex, simulation=True)

    # 執行一個動作，回傳要交給各模組的事件。不支援或超出範圍時報錯。
    def command(self, action, value=None):
        # 開心反應依機型設定而不同，複製一份避免改到原始設定。
        if action=='happy':
            return [self.event(k,v.copy()) for k,v in self.profile['happy'].items()]
        # 轉頭，單位是度。設定裡有 yaw_limit 的機型才支援。
        if action=='yaw':
            limit=self.profile.get('yaw_limit')
            # 用 type 比對，避免 True 被當成 1。
            if limit is None or type(value)!=int or abs(value)>limit:
                raise ValueError('unsupported yaw or out of bounds')
            return [self.event('motion',dict(yaw_deg=value))]
        if action=='stop':
            self.speed,self.deadline=0,None
            return [self.event('motion',dict(speed_pct=0))]
        # 移動，速度是百分比，模擬時限制在 1 到 20。
        if action=='move':
            if type(value)!=int or not 1<=value<=20:
                raise ValueError('simulation range 1..20')
            # 指令只維持 0.3 秒，沒有持續收到新指令就會停下。
            self.speed,self.deadline=value,self.clock()+0.3
            return [self.event('motion',dict(speed_pct=value,ttl_ms=300))]
        raise ValueError('unknown action')

    # 定時呼叫，移動指令到期就自動停止。
    def tick(self):
        if self.deadline is not None and self.clock()>=self.deadline:
            return self.command('stop')
        return []

if __name__=='__main__':
    for rid in PROFILES:
        print(json.dumps(Robot(rid).command('happy'),ensure_ascii=False))
