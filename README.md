# DARKWOOD FANTASY — AS CRÔNICAS DO VÉU | V25

RPG 2D original de fantasia sombria, exploração, combate e sobrevivência. O jogo é um site estático, sem login obrigatório, engine externa ou servidor pago.

## Jogar

Abra `index.html` em um servidor estático, ou use a publicação do GitHub Pages. O som começa após a interação inicial.

- WASD/setas: movimento; Shift: correr; Espaço/J: ataque; K: esquiva; Q: habilidade; R: defesa/aparo.
- E: interagir; I/B: mochila; M: mapa; L: diário; C: construção; N: enciclopédia; T: beber; F: comer; P: poção; Esc: pausa.
- No celular, use os controles virtuais; conheça Lia para escolher a marca ancestral.
- O painel de missão indica a direção e distância aproximada do objetivo. O mapa mostra os marcos descobertos.

## Edição V18–V25

| Versão | Implementações |
|---|---|
| V18 — Cinematic Design | Arte de título original, retratos dos personagens, atlas de árvores, terra detalhada e HUD revisado. |
| V19 — Character Evolution | Criação do viajante, nome, origem inicial, quatro mantos, sprites e animações direcionais com equipamentos. |
| V20 — Chronicles of the Veil | Sete capítulos e 21 estados de missão, prólogo, cenas de transição, epílogo, opções morais e três desfechos. |
| V21 — Living Kingdom | Mapa expandido de 3.600 × 2.700 para 5.200 × 4.000, 13 locais, 7 NPCs, duas facções, missões opcionais, reputação e pequenas rotinas diurnas/noturnas. |
| V22 — Ascension | Combos, críticos, defesa e aparo temporizado, estados de combate, talentos adicionais e seis relíquias equipáveis. |
| V23 — Forgotten Realms | Cripta, novos oponentes e quatro chefes avançados com áreas de ataque antecipadas e três fases, além do Guardião inicial. |
| V24 — Immersion | Trilha original de exploração e nova trilha de chefes, transição automática, partículas, iluminação, clima e estações. |
| V25 — Definitive Edition | Enciclopédia, bestiário, conquistas, viagem por marcos, bússola de objetivos, três slots de salvamento, preservação de saves antigos e testes. |

## Campanha

**O Despertar** → **Os Ecos de Cinzabruma** → **A Floresta dos Esquecidos** → **O Reino Sepultado** → **A Maldição das Três Marcas** → **A Guerra dos Antigos** → **Além do Véu**.

A primeira parte da campanha permanece compatível com os sistemas V17. As escolhas nas memórias e nas facções alteram a reputação e a disponibilidade de relíquias; a escolha final determina o epílogo. As versões futuras podem expandir consequências e missões.

## Estrutura

- `game.js`: motor original, controles e sistemas de base.
- `art.js`: pixel art, tiles, objetos, sprites e renderização de mundo.
- `rebirth.js`: mecânicas V11–V17, geração com seed, história inicial, persistência, NPCs, sobrevivência e interface.
- `cinematic-art.js`: arte V25, atlas original com fallback procedural, cenários da campanha, personagens e efeitos.
- `chronicles.js`: extensão da campanha, mapa expandido, decisões, combate, relíquias, slots e enciclopédia.
- `index.html` e `style.css`: interface responsiva.
- `assets/darkwood-keyart.webp`, `darkwood-portraits.webp`, `forest-atlas.webp`: imagens originais para Darkwood.
- `assets/forest-theme.mp3`, `assets/veil-battle.mp3`: música instrumental original de exploração e confronto.

Os slots são locais ao navegador. Slot 1 reaproveita o save V17; os novos campos recebem defaults. O mapa original é gerado usando sua seed e dimensões anteriores para manter o posicionamento e identidades dos recursos. Saves V4 são migrados preservando a progressão possível, reiniciando a exploração em um mapa estável. Os slots 2 e 3 são independentes. Não há sincronização em nuvem.

## Testes

```sh
npm install
npm test
python3 -m http.server 8000
```

O teste de lógica e Canvas com DOM simulado cobre a inicialização, criação de personagem, arte do atlas, 21 estados da campanha, NPCs, crafting, construção, chefes, facção, desfecho, relíquias, defesa, slots, compatibilidade V17, salvamento, mapa, diário, morte e retorno. O teste avança alguns encontros por chamadas diretas para verificar os estados, não representa uma sessão manual completa.

Ajustes de dificuldade por playtest, desempenho em celulares físicos, acessibilidade e mais consequências de narrativa continuam recomendados. Nenhuma dependência NPM é necessária no navegador; somente os testes usam Canvas nativo via NPM.
