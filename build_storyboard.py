"""Storyboard → EffectCraft script + player step data for "Transaksi Pertama".

Every screen comes from the FigCraft mockup (exported to assets/, JPEG copies in assets/jpg).
Coordinates of tap targets are in phone-viewport px (390 x 844), taken from the mockup SVGs.
Outputs:
  build/effectcraft.js  - run in EffectCraft (run_script) to build the project
  player/steps.json     - pause markers + hotspots for the interactive HTML player
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(HERE, 'assets', 'jpg')

W, H, FPS = 1920, 1080, 30
PHONE_C = (1340, 540)
PHONE_S = 1.1
SCR_TL = (PHONE_C[0] - 390 * PHONE_S / 2, PHONE_C[1] - 844 * PHONE_S / 2)

STEPS = [
    ('Buka menu navigasi', 'Mulai dari Dashboard. Ketuk ikon menu di kiri atas untuk membuka sidebar.', 'DO'),
    ('Masuk ke Diagnosis Order', 'Setiap transaksi servis dimulai dari Diagnosis Order (DO). Pilih menu Diagnosis Order (DO) di grup Servis.', 'DO'),
    ('Buat DO baru', 'Ketuk tombol Tambah DO untuk membuka form diagnosis kendaraan.', 'DO'),
    ('Pilih pelanggan & kendaraan', 'Cari pelanggan lalu pilih kendaraannya. Kontak, model, dan nomor polisi terisi otomatis. Lengkapi diagnosis.', 'DO'),
    ('Tentukan kepala mekanik', 'Pilih mekanik yang menangani kendaraan. Koefisien komisinya langsung tampil.', 'DO'),
    ('Tambah sparepart', 'Ketuk Tambah Sparepart, cari barangnya, pilih, lalu atur qty.', 'DO'),
    ('Tambah jasa', 'Ketuk Tambah Layanan dan pilih jasa yang dikerjakan. Total DO dihitung otomatis.', 'DO'),
    ('Simpan Diagnosis Order', 'Periksa total biaya, lalu ketuk Save Diagnosis Order.', 'DO'),
    ('Approve Purchase Order', 'DO yang di-approve diteruskan ke Purchase Order. Ubah status PO menjadi Approve.', 'PO'),
    ('Kerjakan Work Order', 'Mekanik mengerjakan Work Order sampai progres 100% dengan status Approve.', 'WO'),
    ('PI: Proses Pembayaran', 'Di Edit Billing, ubah status PI dari Proses menjadi Proses Pembayaran, lalu ketuk Update PI. Invoice hanya bisa dibuat dari PI berstatus ini.', 'PI'),
    ('Buat Invoice dari PI', 'Di Tambah Invoice, pilih nomor transaksi dari PI yang berstatus Proses Pembayaran.', 'Invoice'),
    ('Pilih Dibayar Lunas', 'Status otomatis menjadi Dibayar dan nominal terisi sesuai Kekurangan. Ketuk Process Invoice.', 'Invoice'),
    ('Transaksi pertama selesai!', 'Invoice tercatat Dibayar dan lunas, sehingga PI otomatis berubah menjadi Lunas.', 'Invoice'),
]
STAGES = ['DO', 'PO', 'WO', 'PI', 'Invoice']


class TL:
    def __init__(self):
        self.t = 0.0
        self.screens = []   # {asset, tIn, tOut, fade, keys}
        self.taps = []      # [t, x, y]
        self.caps = []      # {step, tIn, tOut}
        self.markers = []   # {t, step, target}
        self.cur = None
        self.step_i = None

    def show(self, asset, scroll=0, fade=0.25):
        if self.cur:
            self.cur['tOut'] = self.t + fade
        self.cur = {'asset': asset, 'tIn': self.t, 'tOut': None, 'fade': fade, 'keys': [[self.t, scroll]]}
        self.screens.append(self.cur)

    def scroll(self, y, dur):
        self.cur['keys'].append([self.t, self.cur['keys'][-1][1]])
        self.t += dur
        self.cur['keys'].append([self.t, y])

    def hold(self, d):
        self.t += d

    def tap(self, xy):
        self.taps.append([round(self.t, 3), xy[0], xy[1]])
        self.t += 0.45

    def step(self, k):
        if self.caps:
            self.caps[-1]['tOut'] = self.t + 0.25
        self.caps.append({'step': k, 'tIn': self.t + 0.1, 'tOut': None})
        self.step_i = k

    def wait(self, target=None):
        self.markers.append({'t': round(self.t, 3), 'step': self.step_i, 'target': target})
        if target:
            self.tap(target)


def build():
    s = TL()
    # 1 Dashboard -> sidebar
    s.show('s01-dashboard', fade=0); s.step(1); s.hold(1.4)
    s.wait((26, 32)); s.show('s02-sidebar'); s.hold(0.5)
    # 2 menu DO
    s.step(2); s.hold(0.7)
    s.wait((112, 480)); s.show('s03-do-daftar'); s.hold(0.5)
    # 3 Tambah DO
    s.step(3); s.hold(0.7)
    s.wait((322, 796)); s.show('s04-do-tambah'); s.hold(0.5)
    # 4 pelanggan: open picker, pick MR CANDRA, form fills
    s.step(4); s.hold(0.7)
    s.wait((195, 370)); s.show('t05-do-pelanggan', fade=0.15); s.hold(0.6)
    s.wait((150, 467)); s.show('t09-do-terisi', 0, fade=0.2); s.hold(0.6); s.scroll(240, 1.4); s.hold(1.0)
    # 5 mekanik
    s.step(5); s.show('t06-do-mekanik', fade=0.3); s.hold(0.9)
    s.wait((150, 501)); s.show('t09-do-terisi', 742, fade=0.2); s.hold(1.0)
    # 6 sparepart
    s.step(6); s.show('t07-do-sparepart', fade=0.3); s.hold(0.9)
    s.wait((150, 501)); s.show('t09-do-terisi', 1280, fade=0.2); s.hold(1.0)
    # 7 jasa
    s.step(7); s.show('t08-do-jasa', fade=0.3); s.hold(0.9)
    s.wait((160, 149)); s.show('t09-do-terisi', 1540, fade=0.2); s.hold(0.6)
    # 8 simpan
    s.step(8); s.hold(0.7)
    s.wait((270, 799)); s.show('t10-do-tersimpan', fade=0.3); s.hold(1.8)
    # 9 PO approve
    s.step(9); s.hold(0.4); s.show('t11-po-edit', 0, fade=0.3); s.hold(0.6); s.scroll(598, 1.3); s.hold(0.4)
    s.wait((195, 422)); s.show('t12-po-status', fade=0.15); s.hold(0.7)
    s.tap((100, 501)); s.show('t11-po-edit', 598, fade=0.15); s.hold(0.9)
    # 10 WO
    s.step(10); s.show('t13-wo-kartu', fade=0.3); s.hold(1.4)
    s.wait(None)
    # 11 PI -> Proses Pembayaran -> Update PI
    s.step(11); s.show('t14-pi-edit', 0, fade=0.3); s.hold(0.6); s.scroll(124, 0.9); s.hold(0.4)
    s.wait((195, 422)); s.show('t15-pi-status', fade=0.15); s.hold(0.6)
    s.wait((130, 501)); s.show('t16-pi-proses-pembayaran', 124, fade=0.15); s.hold(0.6); s.scroll(330, 0.9); s.hold(0.3)
    s.wait((200, 641)); s.hold(0.4)
    # 12 Invoice: pick transaction
    s.step(12); s.show('t17-inv-tambah', fade=0.3); s.hold(0.8)
    s.wait((195, 300)); s.show('t18-inv-transaksi', fade=0.15); s.hold(0.6)
    s.wait((180, 288)); s.show('t19-inv-dari-pi', 0, fade=0.2); s.hold(0.8); s.scroll(138, 0.8); s.hold(0.3)
    # 13 Dibayar Lunas (autofill) -> Process Invoice
    s.step(13); s.hold(0.6)
    s.wait((110, 542)); s.show('t20-inv-lunas', 138, fade=0.2); s.hold(1.6)
    s.wait((300, 801)); s.show('t21-inv-daftar', fade=0.3); s.hold(0.4)
    # 14 result: invoice Dibayar, PI auto Lunas
    s.step(14); s.hold(2.0); s.show('t22-pi-lunas', fade=0.4); s.hold(2.6)
    s.markers.append({'t': round(s.t, 3), 'step': 14, 'target': None, 'end': True})
    s.cur['tOut'] = None  # last screen stays until the comp ends
    s.caps[-1]['tOut'] = s.t + 1
    return s


def comp_xy(xy):
    return [round(SCR_TL[0] + xy[0] * PHONE_S, 1), round(SCR_TL[1] + xy[1] * PHONE_S, 1)]


def main():
    s = build()
    dur = round(s.t + 0.5, 2)
    stage_of = [STAGES.index(st[2]) for st in STEPS]
    data = {
        'W': W, 'H': H, 'FPS': FPS, 'dur': dur, 'phoneC': PHONE_C, 'phoneS': PHONE_S,
        'assetsDir': ASSETS,
        'assets': sorted({sc['asset'] for sc in s.screens}),
        'screens': s.screens,
        'taps': [[t] + comp_xy((x, y)) for t, x, y in s.taps],
        'caps': s.caps, 'steps': [[a, b] for a, b, _ in STEPS], 'stageOf': stage_of, 'stages': STAGES,
        'markers': s.markers,
    }
    os.makedirs(os.path.join(HERE, 'build'), exist_ok=True)
    def rnd(o):
        if isinstance(o, float): return round(o, 3)
        if isinstance(o, list): return [rnd(x) for x in o]
        if isinstance(o, dict): return {k: rnd(v) for k, v in o.items()}
        return o
    data = rnd(data)
    js = open(os.path.join(HERE, 'build_effectcraft.js')).read().replace('/*DATA*/', json.dumps(data, ensure_ascii=False))
    open(os.path.join(HERE, 'build', 'effectcraft.js'), 'w').write(js)
    player = {'width': W, 'height': H, 'fps': FPS, 'duration': dur, 'total': len(STEPS),
              'steps': [{'title': a, 'desc': b} for a, b, _ in STEPS],
              'pauses': [{'t': m['t'], 'frame': round(m['t'] * FPS), 'step': m['step'], 'end': m.get('end', False),
                          'hotspot': comp_xy(m['target']) if m['target'] else None} for m in s.markers]}
    os.makedirs(os.path.join(HERE, 'player'), exist_ok=True)
    json.dump(player, open(os.path.join(HERE, 'player', 'steps.json'), 'w'), ensure_ascii=False, indent=1)
    print('duration', dur, 'screens', len(s.screens), 'taps', len(s.taps), 'pauses', len(s.markers), 'js bytes', len(js))


if __name__ == '__main__':
    main()
