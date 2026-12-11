# PropScale: SaaS de marketing e vendas com IA para o mercado imobiliário

> **Estudo de caso.** O código-fonte é privado. Este repositório documenta o problema, o produto, a arquitetura e as decisões técnicas.

## O problema

Corretores e imobiliárias no Brasil vendem por Instagram e WhatsApp, e esbarram nos mesmos obstáculos (detalhados em [docs/estudo-de-mercado.md](docs/estudo-de-mercado.md)):

- Produzir conteúdo que gere alcance **e** venda: quem só posta anúncio de imóvel satura os seguidores; quem só posta conteúdo educativo não vende.
- Responder rápido e bem nas conversas, porque quem responde primeiro leva o lead.
- Montar uma oferta diferenciada quando os imóveis são parecidos.
- Seguir as regras de publicidade do CRECI.

## A solução

Uma plataforma web, também empacotada como app, em que o corretor conversa com uma IA especializada que o guia por fluxos de trabalho do setor.

| Fluxo | O que entrega |
| --- | --- |
| Conteúdo viral para Instagram | Roteiro de vídeo com gancho, desenvolvimento, CTA e hashtags |
| Anúncios pagos | Headline, texto, CTA, variações A/B e sugestão de segmentação |
| Análise de conversa | Pontos fortes, oportunidades perdidas, objeções e roteiro melhorado |
| Análise de proposta | Avaliação de completude e persuasão, com recomendações |
| Processo de vendas | Roteiros da prospecção ao pós-venda |

### Funcionalidades principais

- **"Escadinha" da IA:** um fluxo guiado em 5 etapas (oferta → conteúdo → anúncios → conversas → dados), com barra de progresso e perguntas específicas em cada etapa.
- **Memória de contexto:** as conversas ficam salvas e a IA reaproveita as 3 mais recentes do mesmo tipo para personalizar as respostas.
- **Painel** com métricas de conteúdo, acompanhamento de campanhas e central de notificações.
- **Painel administrativo e logs de auditoria.**
- **Exportação em PDF** dos resultados (parcial: ainda não cobre todos os fluxos).
- **App Android e iOS** a partir da mesma base web, via Capacitor.

Detalhes em [docs/funcionalidades-implementadas.md](docs/funcionalidades-implementadas.md), [docs/historico-e-contexto-da-ia.md](docs/historico-e-contexto-da-ia.md) e [docs/app-mobile.md](docs/app-mobile.md).

## Arquitetura

```
Cliente React (Vite)  ──tRPC──▶  Servidor Express (Node)  ──▶  MySQL (Drizzle ORM)
        │                               │
        │                               ├──▶ Provedor de IA (prompts por fluxo + contexto salvo)
        │                               └──▶ Armazenamento S3 (arquivos)
        ▼
Capacitor ──▶ Android / iOS
```

| Camada | Tecnologias |
| --- | --- |
| Front-end | React 19, TypeScript, Vite, Tailwind CSS 4, Radix UI, TanStack Query, React Hook Form + Zod, Recharts |
| API | tRPC 11 sobre Express, validação com Zod |
| Dados | MySQL com Drizzle ORM e migrações versionadas |
| Arquivos | AWS S3 (URLs pré-assinadas) |
| Mobile | Capacitor 8 (Android e iOS) |
| Qualidade | TypeScript estrito, Vitest, Prettier |

## Decisões técnicas

| Decisão | Vantagem |
| --- | --- |
| tRPC em vez de REST | Tipos compartilhados de ponta a ponta entre cliente e servidor, sem precisar escrever contratos à mão |
| Um prompt especializado por fluxo | Cada tarefa (roteiro, anúncio, análise) tem uma estrutura de saída própria e previsível |
| Reaproveitar as 3 últimas conversas do mesmo tipo como contexto | Personaliza as respostas sem banco vetorial e limita o tamanho do prompt |
| Capacitor em vez de reescrever em React Native | Uma única base de código para web, Android e iOS, com acesso à câmera do aparelho |
| Drizzle ORM | Esquema tipado em TypeScript e migrações versionadas |

## Próximos passos

- Trocar a verificação de administrador por ID fixo por **controle de acesso por papel** (RBAC).
- Cache das respostas da IA com tempo de expiração, para reduzir custo e latência.
- Histórico e comparação de versões do conteúdo gerado.
- Integração de compartilhamento com Instagram e WhatsApp.

## Status

Em desenvolvimento. Código-fonte privado, que posso apresentar em processos seletivos.
