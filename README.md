# ban-discord

Bot de prefixo `x!` que identifica membros com status offline e pode bani-los
após confirmação explícita.

## Configuração

1. Use Node.js 18 ou superior e execute `npm install`.
2. Copie `.env.example` para `.env` e preencha `DISCORD_TOKEN`.
3. No Discord Developer Portal, habilite os intents privilegiados **Server
   Members**, **Presence** e **Message Content**. Convide o bot com a permissão
   **Banir membros** e posicione seu cargo acima dos cargos dos alvos.
4. Inicie com `npm start`.

## Uso

- `x!ban`: apenas simula e informa quantos membros offline podem ser banidos.
- `x!ban --confirmar`: executa os banimentos, com intervalo de 1,5 segundo
  entre cada tentativa.

O comando só pode ser usado por membros com a permissão **Banir membros**.
Somente membros cujo status de presença seja exatamente `offline` são
considerados; membros sem presença disponível não são incluídos.
