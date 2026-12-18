## Why

Lei nº 15.588/2026, publicada em 16 de dezembro de 2026, passa a tributar pelo IR a 5% os rendimentos de LCI, LCA, LIG, CRI e CRA a partir de 1º de janeiro de 2027. O app hoje trata esses títulos como isentos para sempre e, depois da virada, mostraria resultados líquidos errados. Antes da data, os usuários também precisam entender que o prazo de 31 de dezembro de 2026 está chegando.

## What Changes

- **Regra de IR por data de início do investimento**: até 31 de dezembro de 2026, LCI, LCA, LIG, CRI e CRA continuam isentos. A partir de 1º de janeiro de 2027, passam a pagar IR fixo de 5% sobre o rendimento positivo, retido na fonte em caráter definitivo, sem tabela regressiva.
- **Sem mudança para os demais títulos**: debêntures incentivadas continuam isentas; CDB, LF, debênture comum e Tesouro Direto continuam na tabela regressiva; Renda Variável continua isenta; IOF e custódia continuam como estão.
- **Reinvestimento no simulador**: cada trecho usa a regra da sua própria data de início. Um reinvestimento iniciado em 2027 ou depois em LCI, LCA, LIG, CRI ou CRA usa o regime de 5%, mesmo que o aporte inicial tenha começado em 2026.
- **Aviso datado**: banner no topo do app, exibido entre a publicação da lei e 31 de dezembro de 2026, informa a mudança, a data de vigência, a regra de quem foi emitido e integralizado até 31/12/2026, que debêntures incentivadas seguem isentas e cita a Lei nº 15.588/2026, com link para "Como calculamos".
- **Selo e tabela**: o selo tributário do ativo passa a distinguir "Isento", "IR 5%" e "Tributado"; a coluna de IR já mostra a alíquota.
- **Taxa equivalente com 5%**: o usuário escolhe o regime do outro lado, isento (debênture incentivada ou título emitido e integralizado até 31/12/2026) ou IR 5% (LCI, LCA, LIG, CRI e CRA a partir de 2027). O cálculo exato e o atalho aplicam o fator de retenção de cada lado, e o padrão do outro lado muda de isento para 5% em 1º de janeiro de 2027.
- **Textos e ajuda**: "Como calculamos" documenta o novo regime, a retenção definitiva, a regra de transição e a conversão contra o regime de 5%.

## Capabilities

### New Capabilities
- `aviso-tributacao-2027`: banner datado que anuncia a Lei nº 15.588/2026 antes da vigência e some quando a nova regra entra em vigor.

### Modified Capabilities
- `motor-calculo`: regime de IR fixo de 5% para LCI, LCA, LIG, CRI e CRA a partir de 2027, decisão pela data de início do investimento e manutenção da isenção de debênture incentivada.
- `comparador-ativos`: selo tributário distingue isento, IR 5% e tributado, refletindo a data corrente.
- `simulador-carteira`: cada trecho (principal e reinvestimento) usa o regime da sua data de início; exemplos e cenários atualizados.
- `taxa-equivalente`: conversão entre a tabela regressiva e o regime de 5%, com o lado isento restrito a debênture incentivada ou título emitido e integralizado até 31/12/2026.
- `estado-persistente`: o regime escolhido no outro lado da taxa equivalente é salvo, restaurado e codificado no link; estados antigos sem o campo usam o padrão da data corrente.
- `ajuda-formulas`: seção de IR, fórmulas de equivalência e textos relacionados documentam o regime de 5%, a retenção definitiva, a transição e a isenção de debêntures incentivadas.

## Impact

- **Motor** (`src/lib/engine/`): `types.ts` ganha um regime de 5%; `tax-rules.ts` decide o regime pela data de início; `result.ts` aplica 5% sobre o ganho; `equivalence.ts` aceita o regime do outro lado e generaliza o fator de retenção; `simulator.ts` passa a data de início de cada trecho.
- **Estado e UI** (`src/lib/state/`, `src/lib/ui/`, `src/App.svelte`): badge com três estados; novo banner datado; `EquivalenceInputs` ganha o regime do outro lado, com padrão pela data corrente, persistência e codificação no link.
- **Páginas** (`src/pages/`): taxa equivalente ganha o seletor de regime, rótulos e tabela com as duas alíquotas; textos da ajuda; gráfico do comparador deixa de mostrar degraus para títulos com IR fixo de 5%.
- **Fora de escopo**: campo de data de emissão/integralização por ativo para manter isenção de títulos antigos depois de 2027. O banner e a ajuda explicam a regra de transição, mas a simulação continua tratando o investimento como iniciado na data corrente.
- **Dependências**: nenhuma nova.
