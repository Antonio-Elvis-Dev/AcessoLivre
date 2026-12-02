# Etapa 1 — Escuta da comunidade

**Objetivo:** confirmar com pessoas com deficiência, o NAPNE do IFAL e associações de
Arapiraca quais recursos de acessibilidade mais importam em cada categoria, para fechar
as perguntas de avaliação do app (`packages/shared/src/categories.ts`).

**Formato:** conversa presencial (30 a 40 min por pessoa ou grupo pequeno) e o mesmo
questionário em formulário on-line, para quem preferir.

## 1. Termo de participação (ler em voz alta)

> Este é um projeto de estudantes do IFAL Arapiraca para criar um aplicativo que mostra
> se os lugares da cidade são acessíveis. Queremos ouvir você para saber o que é mais
> importante avaliar. A conversa leva uns 30 minutos. Não vamos anotar seu nome
> completo nem seus documentos. Você pode não responder alguma pergunta e pode parar
> quando quiser. As respostas serão usadas só neste projeto.

- [ ] A pessoa concorda em participar
- [ ] Autoriza anotar as respostas
- [ ] Autoriza gravar o áudio (opcional)

Código do participante: `P__` · Data: ____ · Local: ____ · Quem conduziu: ____

## 2. Perfil (sem identificar a pessoa)

- Faixa de idade: ( ) até 17 ( ) 18 a 29 ( ) 30 a 59 ( ) 60 ou mais
- Como você se descreve? (pode marcar mais de uma)
  ( ) deficiência física / mobilidade reduzida ( ) deficiência visual / baixa visão
  ( ) surdez / deficiência auditiva ( ) deficiência intelectual ( ) autismo
  ( ) idoso(a) ( ) familiar ou acompanhante ( ) profissional da área ( ) outro: ____
- Usa celular com: ( ) leitor de tela ( ) fonte grande ( ) Libras / vídeo ( ) nenhum recurso
- Celular: ( ) Android ( ) iPhone ( ) não usa

## 3. Roteiro de conversa

1. Me conte de um lugar em Arapiraca onde você teve dificuldade para entrar ou ser atendido(a). O que aconteceu?
2. E um lugar onde foi fácil? O que esse lugar tinha de bom?
3. Antes de sair de casa, o que você gostaria de saber sobre o lugar?
4. Quais tipos de lugar você mais precisa visitar? (saúde, banco, mercado, escola, órgão público, lazer...)
5. O caminho até o lugar (calçada, travessia, ônibus) também é um problema? Qual o pior trecho?
6. Você confiaria numa avaliação feita por outras pessoas? O que faria você confiar mais?
7. Como você prefere usar um aplicativo? (texto grande, áudio, desenhos/pictogramas, Libras, alto contraste)
8. O nome "AcessoLivre" e o jeito nordestino de falar ("Oxe, esse lugar tá acessível?") combinam? Atrapalham?

## 4. Questionário de priorização

Para cada item, marque a importância: **3** = essencial · **2** = importante · **1** = pouco importante · **N** = não sei.
As chaves (`mob_...`) são as perguntas atuais do app.

### Mobilidade
| Recurso | Chave | 3 | 2 | 1 | N |
|---|---|---|---|---|---|
| Rampa ou entrada sem degrau | `mob_entrada_sem_degrau` | | | | |
| Porta com pelo menos 80 cm | `mob_porta_larga` | | | | |
| Circulação interna sem degraus ou obstáculos | `mob_circulacao_livre` | | | | |
| Banheiro adaptado | `mob_banheiro_adaptado` | | | | |
| Vaga de estacionamento reservada | | | | | |
| Balcão ou caixa em altura acessível | | | | | |

### Deficiência visual
| Recurso | 3 | 2 | 1 | N |
|---|---|---|---|---|
| Piso tátil | | | | |
| Informações em braille | | | | |
| Boa iluminação e contraste nas placas | | | | |
| Atendente que descreve e acompanha | | | | |
| Cardápio ou informação acessível pelo celular | | | | |

### Deficiência auditiva
| Recurso | 3 | 2 | 1 | N |
|---|---|---|---|---|
| Atendimento em Libras | | | | |
| Avisos visuais (senha em painel, alarme com luz) | | | | |
| Atendimento por escrito ou mensagem | | | | |

### Comunicação e cognição
| Recurso | 3 | 2 | 1 | N |
|---|---|---|---|---|
| Placas com pictogramas | | | | |
| Linguagem simples no atendimento | | | | |
| Ambiente calmo / sala de espera tranquila | | | | |

### Serviços
| Recurso | 3 | 2 | 1 | N |
|---|---|---|---|---|
| Atendimento prioritário respeitado | | | | |
| Funcionários preparados | | | | |
| Cadeira de rodas ou apoio disponível no local | | | | |

Faltou algum recurso importante? ____________________________________________

## 5. Consolidação (preencher depois)

| Chave ou recurso | Categoria | Nº de "essencial" | Nº de "importante" | Média (3/2/1) | Decisão (manter / incluir / tirar / reescrever) | Texto final da pergunta |
|---|---|---|---|---|---|---|
| | | | | | | |

**Regra de decisão sugerida:** média ≥ 2,3 entra; entre 1,8 e 2,3 entra se for citado
espontaneamente na conversa; abaixo de 1,8 sai. Para mudar uma pergunta já usada,
crie uma `key` nova e desative a antiga (veja o comentário em `categories.ts`).

**Resumo das falas** (temas que se repetiram, com o código do participante):

-
