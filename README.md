# TakeFlow Studio

Edite vídeos com o Codex usando seus próprios takes, referências e identidade visual. O TakeFlow reúne uma skill de edição, pastas para organizar o material e um motor local de montagem com FFmpeg e Remotion.

**Windows x64** · **Node.js 24 com npm** · **Chrome ou Edge** · **Codex**

## Instale em três passos

1. Instale o [Node.js 24](https://nodejs.org/) com npm. Confira se o Chrome ou o Edge está instalado.
2. Escolha o [pacote completo com acervo](https://github.com/misaelmarx/takeflow-studio/releases/download/acervo-v1/TakeFlow-Studio-Completo.zip) ou a [versão leve](https://github.com/misaelmarx/takeflow-studio/archive/refs/heads/main.zip). Extraia o ZIP em uma pasta nova, por exemplo em `C:\TakeFlow`.
3. Dê dois cliques em **instalar.cmd**. Aguarde a mensagem de conclusão e abra a pasta que contém esse arquivo no Codex.

A instalação usa internet para baixar dependências e ferramentas. Você também pode instalar pelo PowerShell na raiz da pasta.

```powershell
.\instalar.cmd
```

## Faça sua primeira edição

Coloque os takes em **01 - Vídeos originais**, exemplos de estilo em **02 - Referências** e sua marca em **06 - Identidade visual**. No Codex, escreva algo como

> Use $master-video-editing para criar um Reel vertical de 30 segundos. Estude as transições das referências, sincronize os cortes com a batida e use as cores da minha marca. Salve a primeira versão na pasta 08.

A skill fica dentro do projeto. O trabalho começa quando você faz o pedido. O resultado depende das mídias e das escolhas de edição.

## Experimente sem filmar

Na raiz da pasta, rode o comando abaixo para gerar uma animação de seis segundos, analisar os cortes e testar uma montagem com dois trechos, legendas, trilha e efeitos.

```powershell
node scripts/verificar.cjs
```

Abra `Sistema/teste/Ritmo.mp4`. O terminal também mostra o caminho da montagem de teste.

## Recursos

- Análise de metadados, quadros de referência e possíveis cortes.
- Montagem por quadros, legendas SRT, títulos animados, barras rítmicas, glitch, contagem regressiva e transições.
- Mixagem com trilha, efeitos pontuais e separação de coletâneas por silêncio ou marcações.
- Biblioteca inicial com uma trilha original de 120 BPM, cinco efeitos sintetizados e as fontes Archivo, Inter e Montserrat.
- Transcrição local com Whisper e instalação do Blender para trabalhos 3D, ambas opcionais.

Veja [o guia de edição](docs/edicao.md) para instalar os opcionais, adicionar músicas e fontes ou editar uma montagem manualmente.

## Conteúdo e licença

O pacote completo inclui 8 referências, 76 músicas, 107 efeitos em WAV, as 3 coletâneas de efeitos, 76 estilos de fontes, arquivos compactados, catálogos, notas de estilo e 2 vídeos finalizados. Os originais da pasta 01 ficam de fora. A versão leve gera a biblioteca inicial na instalação. Use uma pasta nova para preservar os códigos de cada biblioteca.

Consulte as licenças que acompanham cada recurso antes de usá-lo. Há fontes de uso pessoal e de demonstração. As músicas M66 a M72 incluem arquivos de atribuição. A disponibilidade para download não implica autorização para qualquer uso comercial.

O código original está publicado sem licença por enquanto. Dependências, programas e fontes têm seus próprios termos. As licenças das fontes instaladas acompanham os arquivos na pasta 05. Confira os termos do [Remotion](https://www.remotion.dev/license) e dos recursos que usar em cada projeto.
