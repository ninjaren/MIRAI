"""Offline simulator. Does not connect to any hardware."""
import json, uuid
from pathlib import Path
from time import monotonic
PROFILES=json.loads(Path(__file__).with_name('robots.json').read_text(encoding='utf8'))

class Robot:
    def __init__(self, rid, clock=monotonic):
        if rid not in PROFILES:
            raise ValueError('unknown robot')
        self.rid, self.profile, self.clock = rid, PROFILES[rid], clock
        self.deadline=None
        self.speed=0

    def event(self, module, data):
        if module not in self.profile['modules']:
            raise ValueError('unsupported module')
        return dict(v=1, robot=self.rid, module=module, payload=data,
                    id=uuid.uuid4().hex, simulation=True)

    def command(self, action, value=None):
        if action=='happy':
            return [self.event(k,v.copy()) for k,v in self.profile['happy'].items()]
        if action=='yaw':
            limit=self.profile.get('yaw_limit')
            if limit is None or type(value)!=int or abs(value)>limit:
                raise ValueError('unsupported yaw or out of bounds')
            return [self.event('motion',dict(yaw_deg=value))]
        if action=='stop':
            self.speed,self.deadline=0,None
            return [self.event('motion',dict(speed_pct=0))]
        if action=='move':
            if type(value)!=int or not 1<=value<=20:
                raise ValueError('simulation range 1..20')
            self.speed,self.deadline=value,self.clock()+0.3
            return [self.event('motion',dict(speed_pct=value,ttl_ms=300))]
        raise ValueError('unknown action')

    def tick(self):
        if self.deadline is not None and self.clock()>=self.deadline:
            return self.command('stop')
        return []

if __name__=='__main__':
    for rid in PROFILES:
        print(json.dumps(Robot(rid).command('happy'),ensure_ascii=False))
