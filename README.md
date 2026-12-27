# DARKWOOD FANTASY — REBIRTH (V17)

RPG 2D de fantasia sombria, exploração e sobrevivência. Funciona diretamente em um navegador moderno, sem servidor de aplicação, login ou engine externa.

## Jogar

Abra `index.html` em um servidor estático, ou acesse a publicação configurada no GitHub Pages. O jogo funciona com teclado e controles de toque. A música começa após uma interação do usuário.

- WASD/setas: movimento; Shift: correr; Espaço/J: ataque; K: esquiva; Q: habilidade da classe.
- E: interação; I/B: inventário; M: mapa; L: diário e talentos; C: construção; T: beber; F: comer; P: poção; Esc: pausa.
- No celular, utilize o direcional virtual e os botões na tela.
- Comece conversando com Lia, próxima ao abrigo.

## V11–V17

| Versão | Entrega |
|---|---|
| V11 | Colisão corrigida, inicialização ordenada, menus bloqueiam simulação, salvamento com seed e identidades estáveis, tela de morte e retorno, migração de progresso V4. |
| V12 | Arte pixel original renderizada e cacheada, sprites direcionais, animação de passos, armas visíveis, cenário detalhado, profundidade por coordenada Y, menu inicial e HUD. |
| V13 | Mundo com seis locais, floresta, vila, pântano, ruínas, gruta e santuário; rio/ponte, NPCs com diálogos, comércio e mapa real. |
| V14 | Quatro famílias de inimigos comuns, Guardião, antecipação visual de ataques, magia a distância, esquiva, golpes de classe e recompensas. |
| V15 | XP, níveis, moedas, talentos de força/vitalidade/agilidade, equipamentos aprimoráveis, diário, missão de oito etapas, descobertas. |
| V16 | Fome/sede, água, caça, horta, fogueira posicionável, poço, leito, muralha, crafting e recuperação. |
| V17 | Arco narrativo Capítulo I, clima, dia/noite, música instrumental original de 25 s, efeitos sonoros, configurações e autosave. |

## Arquitetura

- `game.js`: motor original, utilitários, controles, combate e renderização base; correções estruturais.
- `art.js`: pipeline pixel-art original, tiles cacheados, sprites, objetos e cenário.
- `rebirth.js`: mundo com seed, gameplay avançado, persistência, interação, progressão e interface.
- `style.css`, `index.html`: HUD responsivo e menus.
- `assets/forest-theme.mp3`: trilha instrumental original criada para o projeto. Sem material musical de terceiros.
- `tests/smoke.cjs`: teste automatizado da lógica e renderização Canvas com DOM simulado.

Salvamento local na chave `darkwood-fantasy-save-v17`; dados V4 são migrados quando não existe save novo. Como o mapa V4 era aleatório e não salvava todas as posições, a migração preserva atributos e inventário, mas recomeça a exploração em um mapa estável novo.

O jogo salva automaticamente a cada 45 segundos de jogo ativo, ao escolher a classe, ao terminar o capítulo, ao sair pelo menu e quando o navegador sinaliza encerramento da página. O salvamento é local ao navegador; não há sincronização em nuvem.

## Desenvolvimento e testes

Não há etapa de build. Execute `python3 -m http.server 8000` e abra o endereço local. Para executar os testes, instale as dependências de desenvolvimento com `npm install` e rode `npm test`.

O teste automatizado cobre inicialização, Canvas, classe, crafting, construção, sequência principal de missões, gruta, derrota do chefe, salvamento/restauração consistente, mapa, diário, morte e retorno, e 180 frames. Testes manuais no aparelho físico e revisão visual do HUD em diferentes navegadores ainda são recomendados.

## Próxima etapa

V18: balanceamento com jogadores, otimização no aparelho real, refinamento de acessibilidade, variedade de animações e cenários e mais conteúdo narrativo.
