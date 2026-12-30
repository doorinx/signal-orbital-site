#!/usr/bin/env python3
"""요캠 PWA 아이콘 생성 — 아이소메트릭 복셀 모닥불 + #1F283D 밤하늘.

512 마스터(1024 슈퍼샘플)에서 icon-192 / icon-512 / icon-maskable-512 / apple-touch-icon(180) 생성.
"""
import math
import os
from PIL import Image, ImageDraw, ImageFilter

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'plaza')
BG = (31, 40, 61)          # #1F283D
COS30 = math.cos(math.radians(30))
SS = 2                     # supersample


def shade(rgb, f):
    return tuple(max(0, min(255, int(c * f))) for c in rgb)


def mix(rgb, other, t):
    return tuple(int(a + (b - a) * t) for a, b in zip(rgb, other))


class Voxel:
    def __init__(self, w, h, scale=1.0):
        self.w, self.h = w, h
        self.img = Image.new('RGBA', (w, h), BG + (255,))
        self.scale = scale

    # geometry -------------------------------------------------------------
    def cube(self, layer, gx, gy, gz, col, edge=1.0):
        layer.append((gx, gy, gz, col, edge))

    def _pts(self, gx, gy, gz, edge, ox, oy, s):
        sx = ox + (gx - gy) * s * COS30
        sy = oy + (gx + gy) * s * 0.5 - gz * s
        w = s * COS30 * edge
        h = s * 0.5 * edge
        # tiny inset so neighbouring cubes show a seam line
        top = (sx, sy + s * (1 - edge) * 0.0)
        pts = {
            'T': poly_top(sx, sy, w, h, edge),
        }
        return sx, sy, w, h, edge


def poly_top(sx, sy, w, h):
    # top face: top -> right -> bottom -> left
    return [(sx, sy), (sx + w, sy + h), (sx, sy + 2 * h), (sx - w, sy + h)]


def draw_cube(draw, ox, oy, s, gx, gy, gz, col, edge=0.94, lf_f=0.86, rf_f=0.66):
    sx = ox + (gx - gy) * s * COS30
    sy = oy + (gx + gy) * s * 0.5 - gz * s
    # shrink around the cube's own top centre for seams
    w = s * COS30 * edge
    h = s * 0.5 * edge
    # top face top vertex (shrunk toward face centre)
    top_y = sy + s * (1 - edge) * 0.5
    vert = s * (1 - edge) * 0.5
    t0 = (sx, top_y)
    t1 = (sx + w, top_y + h)
    t2 = (sx, top_y + 2 * h)
    t3 = (sx - w, top_y + h)
    drop = s * edge  # vertical edge length
    # left face
    lf = [t3, t2, (t2[0], t2[1] + drop), (t3[0], t3[1] + drop)]
    rf = [t2, t1, (t1[0], t1[1] + drop), (t2[0], t2[1] + drop)]
    # tiny face gaps
    g = max(1.0, s * 0.012)
    draw.polygon(lf, fill=shade(col, lf_f) + (255,))
    draw.polygon(rf, fill=shade(col, rf_f) + (255,))
    draw.polygon([t0, t1, t2, t3], fill=col + (255,))
    return (t0, t1, t2, t3, drop)


def render(size_master=1024, content_scale=1.0, maskable=False):
    """디자인 좌표(1024 기준)를 content_scale 로 줄여 중앙 배치."""
    S = size_master
    img = Image.new('RGBA', (S, S), BG + (255,))
    cx, cy = S / 2, S / 2

    s = 86.0 * (S / 1024.0) * content_scale   # cube edge px
    ox = cx
    oy = cy + 1.55 * s                        # 모닥불 바닥 중앙

    # ── 밤하늘 별 (아주 옅게) ──────────────────────────────────────────
    stars = [(-0.34, -0.36, 3.2), (0.33, -0.30, 2.6), (-0.22, 0.28, 2.0),
             (0.38, 0.20, 2.8), (0.10, -0.41, 2.2), (-0.40, -0.06, 2.4)]
    d = ImageDraw.Draw(img, 'RGBA')
    for fx, fy, r in stars:
        x, y = cx + fx * S, cy + fy * S
        rr = r * (S / 1024.0)
        d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=(190, 208, 245, 120))

    # ── 바닥 임시 캠프터 (옅은 남색 원) + 불빛 글로우 ─────────────────
    ground = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    gd = ImageDraw.Draw(ground)
    gw, gh = 5.4 * s, 2.7 * s
    gd.ellipse([cx - gw, oy - gh * 0.55, cx + gw, oy + gh * 1.35], fill=(44, 56, 86, 200))
    ground = ground.filter(ImageFilter.GaussianBlur(S * 0.012))
    img.alpha_composite(ground)

    glow = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    gl = ImageDraw.Draw(glow)
    gy = oy - 1.8 * s
    r1 = 4.0 * s
    gl.ellipse([cx - r1, gy - r1 * 0.9, cx + r1, gy + r1 * 0.9], fill=(255, 122, 26, 110))
    glow = glow.filter(ImageFilter.GaussianBlur(S * 0.055))
    img.alpha_composite(glow)
    glow2 = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    g2 = ImageDraw.Draw(glow2)
    r2 = 2.1 * s
    g2.ellipse([cx - r2, gy - r2 * 0.9, cx + r2, gy + r2 * 0.9], fill=(255, 190, 70, 120))
    glow2 = glow2.filter(ImageFilter.GaussianBlur(S * 0.03))
    img.alpha_composite(glow2)

    # ── 복셀 목록 ──────────────────────────────────────────────────────
    vox = []  # (gz, gx, gy, col, edge)

    # 돌 링 (8개 · 회청색)
    stone_c = [(137, 147, 168), (123, 133, 155), (149, 158, 178), (128, 138, 160)]
    ring = [(-3, 0), (3, 0), (0, -3), (0, 3), (-2, -2), (2, -2), (-2, 2), (2, 2)]
    for i, (gx, gy) in enumerate(ring):
        vox.append((0, gx, gy, stone_c[i % len(stone_c)], 0.92))

    # 장작 통나무 2개 교차 (x축 · y축) — 돌보다 반 칸 위
    log_top = (168, 104, 48)
    log_alt = (154, 94, 42)
    for gx in (-2, -1, 0, 1, 2):
        vox.append((0.50, gx, 0, log_top if gx % 2 else log_alt, 0.80))
    for gy in (-2, -1, 0, 1, 2):
        vox.append((0.62, 0, gy, log_alt if gy % 2 else log_top, 0.80))

    # 불꽃 복셀 — 물방울 모양: 밑은 넓고 위로 뾰족, 중심은 밝은 노랑·겉은 주황
    HOT = (255, 240, 156)
    YEL = (255, 208, 66)
    AMB = (255, 168, 40)
    ORG = (255, 122, 26)
    flame = [
        # z, gx, gy, color — z1 3×3 바닥
        (1, -1, -1, ORG), (1, 0, -1, AMB), (1, 1, -1, ORG),
        (1, -1, 0, AMB), (1, 0, 0, HOT), (1, 1, 0, AMB),
        (1, -1, 1, ORG), (1, 0, 1, AMB), (1, 1, 1, ORG),
        # z2 십자 + 뒤 모서리
        (2, 0, -1, AMB), (2, -1, 0, AMB), (2, 0, 0, HOT), (2, 1, 0, AMB), (2, 0, 1, ORG), (2, -1, 1, ORG),
        # z3
        (3, 0, 0, HOT), (3, -1, 0, YEL), (3, 0, 1, AMB),
        # z4 — 위로 살짝 기우는 불길
        (4, 0, 0, YEL), (4, 0, 1, AMB), (4, -1, 0, AMB),
        # z5 — 혀 끝
        (5, 0, 0, AMB), (5, 0, -1, ORG),
        # z6 — 꼭대기
        (6, 0, 0, ORG),
    ]
    for gz, gx, gy, col in flame:
        vox.append((gz + 0.15, gx, gy, col, 0.90))

    # 불티 (작은 복셀)
    sparks = [(-1.7, 0.2, 6.9, 0.30), (1.4, -0.4, 7.6, 0.26), (0.4, 0.3, 8.3, 0.22),
              (-0.7, -0.8, 8.0, 0.20), (2.1, 0.3, 6.4, 0.22)]
    for gx, gy, gz, e in sparks:
        vox.append((gz, gx, gy, (255, 214, 110), e))

    # painter order: 낮은 층 → 높은 층, 같은 층은 뒤(gx+gy 작음) → 앞
    vox.sort(key=lambda v: (round(v[0] * 100), v[1] + v[2], v[1]))

    # 그리기 (각 복셀은 하나의 RGBA 레이어에 그려 합성 — 순서 보장)
    layer = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer, 'RGBA')
    for gz, gx, gy, col, edge in vox:
        is_flame = gz >= 1.0
        if is_flame:
            # 불꽃 복셀은 스스로 빛나는 느낌으로 면 대비를 줄인다
            draw_cube(ld, ox, oy, s, gx, gy, gz, col, edge, lf_f=0.93, rf_f=0.80)
        else:
            draw_cube(ld, ox, oy, s, gx, gy, gz, col, edge)
    img.alpha_composite(layer)
    return img.convert('RGB')


def main():
    os.makedirs(OUT, exist_ok=True)
    master = render(1024, 1.0)
    mask_master = render(1024, 0.67)

    master.resize((512, 512), Image.LANCZOS).save(os.path.join(OUT, 'icon-512.png'), optimize=True)
    master.resize((192, 192), Image.LANCZOS).save(os.path.join(OUT, 'icon-192.png'), optimize=True)
    mask_master.resize((512, 512), Image.LANCZOS).save(os.path.join(OUT, 'icon-maskable-512.png'), optimize=True)
    master.resize((180, 180), Image.LANCZOS).save(os.path.join(OUT, 'apple-touch-icon.png'), optimize=True)

    # 미리보기 시트 (검증용 · 배포 대상 아님)
    prev = os.path.join(OUT, '..', 'evidence-pwa')
    os.makedirs(prev, exist_ok=True)
    sheet = Image.new('RGB', (512 * 2 + 192 + 180 + 120, 620), (240, 240, 240))
    x = 20
    for p, sz in [('icon-512.png', 512), ('icon-maskable-512.png', 512), ('icon-192.png', 192), ('apple-touch-icon.png', 180)]:
        im = Image.open(os.path.join(OUT, p))
        sheet.paste(im, (x, 60))
        x += sz + 20
    sheet.save(os.path.join(prev, 'icon-preview-sheet.png'))
    for p in ('icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'):
        print(p, os.path.getsize(os.path.join(OUT, p)))


if __name__ == '__main__':
    main()
