# Guia de edição

Execute os comandos no PowerShell, a partir da pasta que contém `instalar.cmd`. A instalação padrão inclui FFmpeg e FFprobe. Para acrescentar transcrição local ou Blender, rode apenas os comandos desejados após instalar.

```powershell
node scripts/setup.cjs --whisper
node scripts/setup.cjs --blender
```

O instalador verifica o SHA-256 dos downloads antes da extração. As ferramentas ficam em `Sistema/bin`. O Blender é independente, disponível em `Sistema/bin/blender/blender.exe`.

## Organize o material

| Pasta | O que colocar |
| --- | --- |
| 01 - Vídeos originais | Takes separados por projeto |
| 02 - Referências | Exemplos para estudar enquadramento, ritmo e transições |
| 03 - Músicas | Trilhas e créditos em TXT com o mesmo nome da faixa |
| 04 - Efeitos sonoros | Efeitos individuais, de preferência em WAV |
| 05 - Fontes | Fontes descompactadas TTF, OTF, WOFF ou WOFF2 e suas licenças |
| 06 - Identidade visual | Logotipo, paleta e decisões confirmadas em Estilo.md |
| 07 - Efeitos e transições | Componentes React em movimento.jsx |
| 08 - Vídeos finalizados | Versões finais e créditos |

Após incluir músicas, fontes ou efeitos, rode `node scripts/catalogar.cjs`. Os arquivos `musicas.json`, `fontes.json` e `efeitos.json` em Sistema registram caminhos e identificadores locais. Mantenha `ids.json` para conservar os códigos. Se mudar o nome ou a pasta de um arquivo, revise os planos que o utilizam.

## Estude o ritmo

```powershell
node Sistema/analisar.cjs "02 - Referências/estilo.mp4"
node Sistema/analisar.cjs "01 - Vídeos originais/entrevista.mp4" pt
```

O segundo comando requer Whisper. Cada execução cria uma pasta em `Sistema/analises` com metadados e, para vídeos, uma folha de quadros e os tempos de possíveis cortes. Verifique os cortes no vídeo. Flashes podem gerar marcações extras. Para legendar a sequência final, exporte uma prévia, transcreva essa prévia, corrija o SRT e renderize a partir dos originais.

## Monte por quadros

Use [exemplo.json](../Sistema/teste/exemplo.json) como modelo. Ele usa a animação produzida por `node Sistema/render.cjs` sem argumentos. Para um projeto próprio, salve um plano em `Sistema/projetos/Reel.json`. O exemplo abaixo exige um take de pelo menos quatro segundos.

```json
{
  "width": 1080, "height": 1920, "fps": 30,
  "clips": [
    {"file": "01 - Vídeos originais/take.mp4", "in": 0, "frames": 60},
    {"file": "01 - Vídeos originais/take.mp4", "in": 90, "frames": 30}
  ],
  "music": "03 - Músicas/Ritmo - 120 BPM.wav",
  "musicVolume": 0.15,
  "graphics": [
    {"type": "title", "text": "AO VIVO", "at": 0, "frames": 45, "color": "#ffffff"},
    {"type": "wipe", "at": 54, "frames": 12}
  ],
  "effects": [{"file": "04 - Efeitos sonoros/Passagem.wav", "at": 1.75, "volume": 0.4}]
}
```

```powershell
node Sistema/render.cjs Sistema/projetos/Reel.json "08 - Vídeos finalizados/Reel-v01.mp4"
```

- **Vídeo** — `in` e `frames` usam quadros na taxa de saída, começando em zero. `fit` aceita `contain` para manter a imagem inteira ou `cover` para recorte central. `volume` igual a 1 preserva o nível do take e 0 silencia.
- **Gráficos** — `at` e `frames` usam quadros da montagem. Tipos disponíveis em `graphics` são `title`, `glitch`, `countdown`, `bars` e `wipe`. Use `y` entre 0 e 1 para a posição vertical e `bpm` para o pulso. As barras são uma animação estilizada. A 120 BPM e 30 fps, cada batida ocupa 15 quadros. Centralize o wipe no corte.
- **Áudio** — `effects[].at` e `musicStart` usam **segundos**. `music` aceita caminho relativo à raiz ou código do catálogo. A trilha se repete até o fim. Quando houver TXT de crédito catalogado, entregue o texto gerado junto com a montagem e confira as alterações descritas.
- **Legendas** — acrescente `"srt": "Reel.srt"` com caminho relativo ao plano. Selecione a família com `"fonte": "Inter Variable"` ou um código de fonte. Confira visualmente os acentos. O catálogo não testa a cobertura de caracteres.
- **Entrega** — escolha um novo nome para cada versão. Inspecione início, fim e cortes. Ouça a fala com a música e confira a duração das faixas com FFprobe.

## Separe uma coletânea

```powershell
node Sistema/separar.cjs "01 - Vídeos originais/coletanea.mp4"
```

O detector usa pausas de pelo menos 0,25 s abaixo de −42 dB e salva WAVs numerados em uma nova subpasta de 04. Ouça os trechos antes de nomear. Para controlar os cortes, passe um segundo argumento com o caminho de um JSON como `[{"inicio":0.1,"fim":0.8,"nome":"Estalo"}]`, em segundos. Sons simultâneos continuam misturados. Atualize o catálogo depois da revisão.

## Se algo falhar

- **Node ou npm ausente** — instale o Node.js 24 x64 com npm e reabra o terminal.
- **Navegador em outra pasta** — defina `$env:CHROME_PATH` com o caminho completo do executável antes de renderizar.
- **Download interrompido** — confira a conexão e repita a instalação. Se a verificação de integridade falhar, confira a origem e a versão do pacote.
- **Projeto fora do Git** — a biblioteca, os vídeos e os planos locais são ignorados pelo Git. Guarde uma cópia de segurança própria.
