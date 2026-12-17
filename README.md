# Planta 2D Digital & Passeio 3D — Apartamento Final 02 (Térreo)

Digitalização em escala real (`1:1` em metros) a partir da planta original dos anos 80 e fotos reais do imóvel, incluindo reformas realizadas (cozinha americana integrada com balcão de tijolo de vidro, ampliação da cozinha com remoção do W.C. de serviço, e banco de alvenaria revestida na varanda).

## Funcionalidades

### Planta 2D (`index.html`)
- Renderização vetorial SVG em escala real (`13,425 × 8,80 m`, paredes de `15 cm`)
- Camadas alternáveis (cotas, áreas, louças/bancadas, armários, mobiliário real, pisos, hall, medidas de esquadrias)
- Trena digital interativa (`ΔX`, `ΔY` e distância real em metros)
- Tema claro / escuro sincronizado com o 3D
- Exportação em **SVG**, **PNG** (alta resolução), **DXF (AutoCAD)** e **Impressão / PDF**

### Passeio 3D Interativo (`3d.html`)
- Construído com **Three.js** direto da geometria paramétrica de `plan-data.js`
- Modos **Maquete (Órbita)** e **1ª Pessoa (WASD + Mouse / Pointer Lock 360°)**
- Controles de **Campo de visão horizontal**, **Altura dos olhos**, **Tela cheia** e **Iluminação (Dia / Tarde / Noite)**
- Minimapa interativo clicável e atalhos por ambiente

## Como executar localmente

```powershell
python -m http.server 8123
```

Abra no navegador:
- Planta 2D: `http://localhost:8123`
- Passeio 3D: `http://localhost:8123/3d.html`
