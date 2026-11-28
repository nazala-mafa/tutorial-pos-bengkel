"""Bundle the EffectCraft Lottie export + step data into player/animation-data.js.

A plain <script> works when index.html is opened straight from disk (file://),
where fetch() of a local JSON file is blocked.
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
anim = json.load(open(os.path.join(HERE, 'lottie', 'transaksi-pertama.json')))
steps = json.load(open(os.path.join(HERE, 'player', 'steps.json')))
with open(os.path.join(HERE, 'player', 'animation-data.js'), 'w') as f:
    f.write('window.TUTORIAL_STEPS = ' + json.dumps(steps, ensure_ascii=False) + ';\n')
    f.write('window.TUTORIAL_ANIMATION = ' + json.dumps(anim, separators=(',', ':')) + ';\n')
print('animation-data.js', os.path.getsize(os.path.join(HERE, 'player', 'animation-data.js')) // 1024, 'KB')
