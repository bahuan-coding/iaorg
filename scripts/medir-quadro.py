#!/usr/bin/env python3
"""Mede quadros (PNG/JPG) para comparar telas do jogo com telas de referência.

Uso:
  python3 -I scripts/medir-quadro.py [--recorte=x0,y0,x1,y1] [--so-json|--so-tabela] quadro1.png quadro2.jpg ...
  python3 -I scripts/medir-quadro.py --relatorio --nosso='dir/*.png' --ref=dota2:'dir/*.png' [--ref=outro:'...'] [--recorte-ref=x0,y0,x1,y1]

Cada imagem é levada a 1600 px de largura (Lanczos) e só então medida; o recorte (frações de 0 a 1)
é aplicado depois disso. Medidas (luminância = Rec. 709 sobre os valores sRGB já codificados, 0 a 1):
  lum_media, lum_p5, lum_p95, contraste_rms (desvio-padrão da luminância)
  sat_media (saturação HSV média de todos os pixels), colorfulness (Hasler-Süsstrunk, canais 0 a 255)
  borda (média da magnitude de Sobel não normalizado sobre a luminância 0 a 1)
  celulas_vazias (fração das 16x9 células com borda < 25% da mediana das células), celulas_desvio
  retencao_quarto (borda da imagem a 1/4 ampliada de volta, dividida pela borda original)
  entropia_matiz (bits, 36 faixas, só pixels com saturação > 0,15)
  escuros (fração com luminância < 0,08), claros (> 0,92)
Só usa Pillow e numpy.
"""
import glob
import json
import math
import os
import sys

import numpy as np
from PIL import Image

LARGURA = 1600
CAMPOS = [
    ('lum_media', 'luminância média'), ('lum_p5', 'luminância p5'), ('lum_p95', 'luminância p95'),
    ('contraste_rms', 'contraste RMS'), ('sat_media', 'saturação média'), ('colorfulness', 'colorfulness (H-S)'),
    ('borda', 'densidade de borda (Sobel)'), ('celulas_vazias', 'células vazias 16x9 (fração)'),
    ('celulas_desvio', 'desvio entre células 16x9'), ('retencao_quarto', 'retenção a 1/4'),
    ('entropia_matiz', 'entropia de matiz (bits)'), ('escuros', 'pixels < 0,08 (fração)'), ('claros', 'pixels > 0,92 (fração)'),
]


def carregar(caminho, recorte=None):
    im = Image.open(caminho).convert('RGB')
    if im.width != LARGURA:
        im = im.resize((LARGURA, max(1, round(im.height * LARGURA / im.width))), Image.LANCZOS)
    if recorte:
        x0, y0, x1, y1 = recorte
        im = im.crop((round(x0 * im.width), round(y0 * im.height), round(x1 * im.width), round(y1 * im.height)))
    return im


def sobel(lum):
    """Magnitude de Sobel nos pixels internos (sem bordas da imagem)."""
    a = lum.astype(np.float64)
    gx = (a[:-2, 2:] + 2 * a[1:-1, 2:] + a[2:, 2:]) - (a[:-2, :-2] + 2 * a[1:-1, :-2] + a[2:, :-2])
    gy = (a[2:, :-2] + 2 * a[2:, 1:-1] + a[2:, 2:]) - (a[:-2, :-2] + 2 * a[:-2, 1:-1] + a[:-2, 2:])
    return np.hypot(gx, gy)


def medir(caminho, recorte=None):
    im = carregar(caminho, recorte)
    rgb = np.asarray(im, dtype=np.float64) / 255.0
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
    mx, mn = rgb.max(axis=2), rgb.min(axis=2)
    sat = np.where(mx > 0, (mx - mn) / np.where(mx > 0, mx, 1), 0.0)
    # matiz HSV em graus
    d = mx - mn
    dd = np.where(d > 0, d, 1)
    h = np.where(mx == r, ((g - b) / dd) % 6, np.where(mx == g, (b - r) / dd + 2, (r - g) / dd + 4)) * 60.0
    h = np.where(d > 0, h, 0.0)
    # colorfulness de Hasler-Süsstrunk
    rg = (r - g) * 255.0
    yb = (0.5 * (r + g) - b) * 255.0
    colorf = math.hypot(rg.std(), yb.std()) + 0.3 * math.hypot(rg.mean(), yb.mean())
    # bordas
    mag = sobel(lum)
    borda = float(mag.mean())
    # grade 16x9 (cortada em múltiplos exatos)
    H, W = mag.shape
    ch, cw = H // 9, W // 16
    cel = mag[:ch * 9, :cw * 16].reshape(9, ch, 16, cw).mean(axis=(1, 3))
    med = float(np.median(cel))
    vazias = float((cel < 0.25 * med).mean())
    desvio = float(cel.std())
    # retenção a 1/4
    f = Image.fromarray(lum.astype(np.float32), mode='F')
    peq = f.resize((max(1, f.width // 4), max(1, f.height // 4)), Image.LANCZOS)
    vol = peq.resize(f.size, Image.BICUBIC)
    borda_q = float(sobel(np.asarray(vol, dtype=np.float64)).mean())
    retencao = borda_q / borda if borda > 0 else float('nan')
    # entropia de matiz
    sel = sat > 0.15
    if sel.any():
        cont, _ = np.histogram(h[sel], bins=36, range=(0, 360))
        p = cont[cont > 0] / cont.sum()
        entropia = float(-(p * np.log2(p)).sum())
    else:
        entropia = 0.0
    return {
        'arquivo': caminho, 'tamanho': [im.width, im.height],
        'lum_media': float(lum.mean()), 'lum_p5': float(np.percentile(lum, 5)), 'lum_p95': float(np.percentile(lum, 95)),
        'contraste_rms': float(lum.std()), 'sat_media': float(sat.mean()), 'colorfulness': float(colorf),
        'borda': borda, 'celulas_vazias': vazias, 'celulas_desvio': desvio, 'retencao_quarto': float(retencao),
        'entropia_matiz': entropia, 'escuros': float((lum < 0.08).mean()), 'claros': float((lum > 0.92).mean()),
    }


def tabela(res):
    cab = ['arquivo'] + [c for c, _ in CAMPOS]
    out = ['| ' + ' | '.join(cab) + ' |', '|' + '---|' * len(cab)]
    for m in res:
        out.append('| ' + ' | '.join([os.path.basename(m['arquivo'])] + [f'{m[c]:.4f}' for c, _ in CAMPOS]) + ' |')
    return '\n'.join(out)


def mediana(v):
    return float(np.median(v))


def relatorio(nosso, refs, rec_ref):
    """Uma tabela Markdown por medida: cada quadro, mediana de cada grupo e razão nossa/referência."""
    grupos = {'nosso': [medir(c) for c in nosso]}
    nomes = ['nosso']
    for nome, caminhos in refs:
        grupos[nome] = [medir(c) for c in caminhos]
        nomes.append(nome)
        if rec_ref:
            grupos[nome + ' (sem interface)'] = [medir(c, rec_ref) for c in caminhos]
            nomes.append(nome + ' (sem interface)')
    saida = []
    for campo, titulo in CAMPOS:
        linhas = ['| quadro | valor |', '|---|---|']
        med = {}
        for n in nomes:
            for m in grupos[n]:
                linhas.append(f'| {n}: {os.path.basename(m["arquivo"])} | {m[campo]:.4f} |')
            med[n] = mediana([m[campo] for m in grupos[n]])
            linhas.append(f'| **mediana {n}** | **{med[n]:.4f}** |')
        for n in nomes[1:]:
            r = med['nosso'] / med[n] if med[n] else float('nan')
            linhas.append(f'| **razão nossa / {n}** | **{r:.2f}** |')
        saida.append(f'### {titulo}\n\n' + '\n'.join(linhas))
    resumo = ['| medida | nossa (mediana) | ' + ' | '.join(f'{n} (mediana)' for n in nomes[1:]) + ' | ' + ' | '.join(f'razão / {n}' for n in nomes[1:]) + ' |',
              '|' + '---|' * (2 + 2 * (len(nomes) - 1))]
    for campo, titulo in CAMPOS:
        meds = {n: mediana([m[campo] for m in grupos[n]]) for n in nomes}
        linha = [titulo, f'{meds["nosso"]:.4f}'] + [f'{meds[n]:.4f}' for n in nomes[1:]]
        linha += [f'{(meds["nosso"] / meds[n] if meds[n] else float("nan")):.2f}' for n in nomes[1:]]
        resumo.append('| ' + ' | '.join(linha) + ' |')
    return grupos, '## Resumo das medianas\n\n' + '\n'.join(resumo) + '\n\n' + '\n\n'.join(saida)


def recorte_arg(v):
    x = [float(t) for t in v.split(',')]
    if len(x) != 4 or not (0 <= x[0] < x[2] <= 1 and 0 <= x[1] < x[3] <= 1):
        sys.exit('--recorte espera x0,y0,x1,y1 em frações de 0 a 1, com x0<x1 e y0<y1')
    return tuple(x)


def main():
    args = sys.argv[1:]
    op = {}
    refs = []
    arquivos = []
    for a in args:
        if a.startswith('--'):
            k, _, v = a[2:].partition('=')
            if k == 'ref':
                nome, _, padrao = v.partition(':')
                refs.append((nome, sorted(glob.glob(padrao))))
            else:
                op[k] = v or '1'
        else:
            arquivos.append(a)
    rec = recorte_arg(op['recorte']) if 'recorte' in op else None
    if 'relatorio' in op:
        nosso = sorted(glob.glob(op.get('nosso', '')))
        if not nosso or not refs or any(not c for _, c in refs):
            sys.exit('--relatorio precisa de --nosso=<glob> e --ref=<nome>:<glob> (ao menos um, todos com arquivos)')
        grupos, md = relatorio(nosso, refs, recorte_arg(op['recorte-ref']) if 'recorte-ref' in op else None)
        if 'so-json' in op:
            print(json.dumps(grupos, ensure_ascii=False, indent=1))
        else:
            print(md)
        return
    if not arquivos:
        sys.exit(__doc__)
    res = [medir(c, rec) for c in arquivos]
    if 'so-tabela' not in op:
        print(json.dumps(res, ensure_ascii=False, indent=1))
    if 'so-json' not in op:
        print(tabela(res))


if __name__ == '__main__':
    main()
