# Etapa 4 — Validação de usabilidade

**Objetivo:** verificar se pessoas com diferentes deficiências conseguem usar o app nas
tarefas principais, e medir os requisitos de acessibilidade (RNF04) e desempenho (RNF03).

**Participantes:** 3 a 5 pessoas, cobrindo pelo menos mobilidade, deficiência visual e
deficiência auditiva (e, se possível, deficiência intelectual ou idoso).
**Duração:** 30 a 40 min por pessoa · **Papéis:** 1 mediador(a) e 1 observador(a).

## 1. Preparação

- [ ] API rodando e acessível pelo celular; locais de demonstração carregados
- [ ] Conta de teste criada para cada participante (`teste1@...`), para não usar dados pessoais
- [ ] Celular carregado; leitor de tela (TalkBack/VoiceOver) pronto para quem usa
- [ ] Termo de participação lido (o mesmo de `docs/escuta`)
- [ ] Cronômetro e esta ficha

Explique: *"Estamos testando o aplicativo, não você. Se algo for difícil, é um problema do app. Pense em voz alta enquanto usa."*

## 2. Tarefas

| # | Tarefa (falar assim para a pessoa) | Sucesso quando | Tempo-alvo |
|---|---|---|---|
| T1 | "Encontre a farmácia mais perto e diga se ela é acessível para você." | Abre o detalhe do local e lê o selo | 2 min |
| T2 | "Avalie esse local respondendo às perguntas de mobilidade e envie." | Avaliação enviada (mensagem de agradecimento) | 4 min |
| T3 | "Confirme a avaliação de outra pessoa." | Voto registrado | 1 min |
| T4 | "Veja como chegar a esse local a pé pelo caminho mais acessível." | Rota recomendada na tela e passo a passo lido | 2 min |
| T5 | "Deixe o aplicativo do jeito mais confortável para você ler." | Liga ao menos uma opção no Perfil | 1 min |

T1 e T2 são as tarefas obrigatórias da proposta; T3 a T5 são complementares.

## 3. Ficha de observação (uma por participante)

Participante `P__` · Perfil: ____ · Recursos usados (leitor de tela, fonte, etc.): ____

| Tarefa | Concluiu? (sim / com ajuda / não) | Tempo | Erros (quantos e quais) | Falas e observações |
|---|---|---|---|---|
| T1 | | | | |
| T2 | | | | |
| T3 | | | | |
| T4 | | | | |
| T5 | | | | |

## 4. Questionário SUS (System Usability Scale)

Leia cada frase e peça uma nota de **1 (discordo totalmente) a 5 (concordo totalmente)**.

| # | Afirmação | Nota |
|---|---|---|
| 1 | Eu acho que gostaria de usar este aplicativo com frequência. | |
| 2 | Eu achei o aplicativo mais complicado do que precisava ser. | |
| 3 | Eu achei o aplicativo fácil de usar. | |
| 4 | Eu acho que precisaria de ajuda de outra pessoa para usar este aplicativo. | |
| 5 | Eu achei que as funções do aplicativo estão bem integradas. | |
| 6 | Eu achei que o aplicativo tem muitas coisas sem sentido ou contraditórias. | |
| 7 | Eu imagino que a maioria das pessoas aprenderia a usar este aplicativo rapidamente. | |
| 8 | Eu achei o aplicativo muito difícil de usar. | |
| 9 | Eu me senti confiante ao usar o aplicativo. | |
| 10 | Eu precisei aprender muitas coisas antes de conseguir usar o aplicativo. | |

**Cálculo:** itens ímpares → nota − 1; itens pares → 5 − nota; some tudo e multiplique
por 2,5. Resultado de 0 a 100. Acima de 68 é considerado acima da média.

Para pessoas com deficiência intelectual, a versão com 3 carinhas (😀 😐 🙁) nos itens
1, 3, 4 e 9 é suficiente; registre que foi usada a versão simplificada.

## 5. Checklist de acessibilidade (WCAG 2.2 AA) com leitor de tela

Testar em Android com **TalkBack** e, se possível, iPhone com **VoiceOver**.

| Critério | Como testar | Android | iOS |
|---|---|---|---|
| 1.1.1 Conteúdo não textual | Marcadores, selos e botões com ícone são lidos com texto | | |
| 1.3.1 Informações e relações | Títulos são anunciados como "título"; respostas Sim/Não/Não sei como botões de opção | | |
| 1.4.3 Contraste | Testes automáticos passam (`pnpm mobile test`); conferir ao sol | | |
| 1.4.4 Redimensionar texto | Fonte do sistema no máximo + "Texto maior": nada cortado | | |
| 1.4.11 Contraste não textual | Bordas de campos e botões visíveis | | |
| 2.4.3 Ordem do foco | Deslizar pela tela segue a ordem visual | | |
| 2.5.8 Tamanho do alvo | Todos os botões com pelo menos 44 px (o app usa 48) | | |
| 3.3.1 Identificação de erros | Erros de formulário são anunciados | | |
| 4.1.3 Mensagens de status | "Avaliação enviada", "Rota encontrada" são anunciadas sem mudar o foco | | |
| Alternativa ao mapa | Com leitor de tela ligado, o mapa oferece a lista | | |

Lint automático: `pnpm mobile lint` (eslint-plugin-react-native-a11y) deve passar sem erros.

## 6. Medição do RNF03 (mapa em até 3 s)

Em cada celular, feche o app por completo, abra de novo e anote o valor de
**Perfil → Desempenho**. Repita 3 vezes. Use um build de produção (ou `expo start
--no-dev --minify`) para o número final; no modo de desenvolvimento o tempo é maior.

| Celular (modelo, Android/iOS) | Rede (Wi-Fi / 4G) | Medição 1 | Medição 2 | Medição 3 | Mediana | ≤ 3 s? |
|---|---|---|---|---|---|---|
| | | | | | | |

## 7. Modelo de relatório

1. **Participantes:** quantos, perfis (sem identificar) e recursos que usaram.
2. **Resultados por tarefa:** taxa de conclusão, tempo médio e principais erros.
3. **SUS:** nota por participante e média.
4. **Acessibilidade:** checklist preenchido, problemas encontrados.
5. **Desempenho:** tabela do RNF03.
6. **Problemas e correções:** tabela com gravidade, correção feita (link do commit/PR) ou motivo de não corrigir.
7. **Conclusão:** o app atende aos objetivos? O que fica para a próxima fase (RF06 completo, modo offline...).
