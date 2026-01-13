# 🚀 Desafio Técnico Sênior – Backend PIX (Resolvido)

Este repositório contém a resolução do desafio técnico para o orquestrador de serviços PIX. A solução foca em **arquitetura limpa**, **resiliência extrema** e **testabilidade** num ambiente Node.js moderno.

---

## 🧠 Diagnóstico do Incidente (Post-Mortem)

A análise do comportamento intermitente de "404 - Not Found" e instabilidade revelou três causas principais:

1.  **Stale Cache (Cache Estático):** A aplicação original carregava a lista de participantes apenas no arranque (`startup`). Novos participantes adicionados pelo Banco Central após o deploy não eram reconhecidos, gerando falsos 404.
2.  **Type Mismatch (Erro de Tipagem):** A comparação entre o ISPB da URL (`String`) e o da API (por vezes `Number`) utilizava igualdade estrita (`===`), falhando silenciosamente.
3.  **Falta de Resiliência:** Falhas na API do Banco Central resultavam em erros não tratados ou indisponibilidade total do serviço.

---

## 🛡️ Solução Implementada

Para resolver os problemas e elevar o nível da aplicação, foi implementada uma arquitetura robusta com múltiplas camadas de proteção:

### 1. Cache Inteligente com TTL
Implementação do padrão *Singleton* com *Time-To-Live* (TTL).
- O cache é renovado automaticamente a cada **60 segundos** (configurável).
- Garante dados frescos sem exceder os limites de rate-limit do Banco Central.

### 2. Estratégia de Resiliência em 3 Níveis (Fallback)
O sistema foi desenhado para **nunca falhar** silenciosamente. Em caso de erro na API do BCB, o serviço degrada graciosamente:
1.  **Nível 1 (Ideal):** Busca dados frescos da API do BCB.
2.  **Nível 2 (Stale Cache):** Se a API cair, reutiliza o último cache válido em memória (mesmo expirado).
3.  **Nível 3 (Disaster Recovery):** Se não houver cache (ex: crash/restart durante queda do BCB), o sistema ativa o **Modo de Segurança**, servindo dados de **Mocks estáticos**.
    - *Nota:* As respostas neste modo incluem a flag `isMock: true` para transparência com o cliente.

### 3. Sanitização e Segurança
- Correção da comparação de ISPB para garantir consistência de tipos (`String` vs `String`).
- Tratamento de erros HTTP semânticos (503 Service Unavailable apenas se todas as estratégias falharem).

---

## 🛠️ Decisões Técnicas

- **ES Modules (Native):** Migração total para o sistema de módulos moderno do Node.js (`import`/`export`), alinhado com o ecossistema atual.
- **Jest + Native ESM:** Configuração avançada de testes utilizando `unstable_mockModule` para mockar dependências em módulos ES nativos, sem necessidade de transpilers pesados (Babel/TS).
- **Separação de Responsabilidades:**
    - `server.js`: Entry point e gestão de porta.
    - `app.js`: Definição da aplicação Express (facilitando testes de integração com Supertest).
    - `pix.service.js`: Lógica de negócio, cache e acesso a dados isolados.

---

## ▶️ Como Executar

### Pré-requisitos
- Node.js 18+ (Recomendado: v20 ou v22)

### Instalação
```bash
npm install