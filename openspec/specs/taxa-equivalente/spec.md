# taxa-equivalente Specification

## Purpose

Converts a rate between regressive-taxed assets and either exempt assets (a debênture incentivada or a title issued and settled by 2026-12-31) or assets under the fixed 5% IR regime (LCI, LCA, LIG, CRI and CRA from 2027-01-01), for a given term, so the user can tell what the other side must pay to match a CDB and the other way around.

## Requirements

### Requirement: Convert between taxed and exempt
The user SHALL enter a direction (tributado → outro or outro → tributado), a counterpart regime (isento or IR 5%), an indexer (Pré, % do CDI or IPCA +), a rate and a term. The taxed side SHALL use the regressive IR table and IOF for redemptions within 29 days. The exempt side SHALL represent a debênture incentivada or a title issued and settled by 2026-12-31 and SHALL pay zero IR and zero IOF. The 5% side SHALL represent LCI, LCA, LIG, CRI and CRA from 2027-01-01 and SHALL pay 5% IR on a positive gain with zero IOF. The system SHALL return the rate the other side needs to reach the same net value at maturity.

#### Scenario: CDB to LCI over two years
- **WHEN** CDI is 13,65%, the counterpart regime is IR 5%, the direction is tributado → outro, the rate is 100% do CDI and the term is 730 days
- **THEN** the exact equivalent is 90,60% do CDI and the shortcut is 89,47% do CDI

#### Scenario: LCA to CDB over two years
- **WHEN** CDI is 13,65%, the counterpart regime is IR 5%, the direction is outro → tributado, the rate is 90,60% do CDI and the term is 730 days
- **THEN** the exact equivalent is 100,00% do CDI (within 0,01 p.p.)

#### Scenario: Exempt counterpart over two years
- **WHEN** CDI is 13,65%, the counterpart regime is isento, the direction is tributado → outro, the rate is 100% do CDI and the term is 730 days
- **THEN** the exact equivalent is 86,53% do CDI and the shortcut is 85,00% do CDI

### Requirement: Show exact and shortcut results
The system SHALL show the exact result (tax applied once on the compounded gain at maturity) as the main number and, beside it, an annualized shortcut computed by multiplying the entered rate by the source side's tax-kept factor and dividing by the target side's tax-kept factor. The kept factor SHALL be 1 for exempt, 0.95 for the IR 5% regime, and `(1 − IOF) × (1 − IR)` for the regressive table. The system SHALL show the difference between the two in percentage points.

#### Scenario: Both results displayed
- **WHEN** the user converts 100% do CDI over 730 days from the regressive table to the IR 5% regime
- **THEN** the page shows 90,60% do CDI as exact, 89,47% do CDI as shortcut and a difference of 1,12 p.p.

### Requirement: IR bracket shown
The system SHALL show both IR rates that apply to the entered term: the regressive bracket (for example "IR de 17,5% (361 a 720 dias)") and the counterpart rate, either 0% for exempt or a fixed 5% for the IR 5% regime.

#### Scenario: Term in the 17,5% bracket
- **WHEN** the term is 400 days and the counterpart regime is IR 5%
- **THEN** the page shows "IR de 17,5% (361 a 720 dias)" and the fixed 5% rate on the counterpart side

### Requirement: Equivalence table by term
Below the single result, the system SHALL show the exact equivalent rate and shortcut for the same input at terms of 180, 360, 720 and 1080 days and at the entered term. Each row SHALL show the regressive IR rate, the counterpart IR rate (0% for exempt or 5% for the IR 5% regime), the exact and the shortcut results.

#### Scenario: Table rows
- **WHEN** the user converts 100% do CDI to the IR 5% regime
- **THEN** the table lists the equivalent for 180, 360, 720 and 1080 days and for the entered term, with both IR rates, exact and shortcut

### Requirement: Transition note on equivalence page
On or after 2027-01-01, the equivalence page SHALL default the counterpart regime to IR 5% and SHALL state that LCI, LCA, LIG, CRI and CRA pay 5% IR and that the exempt counterpart means a debênture incentivada or a title issued and settled by 2026-12-31. Before 2027-01-01, the page SHALL default the counterpart regime to exempt and SHALL NOT show the 5% transition note. The user SHALL be able to switch the counterpart regime at any time, and the default SHALL NOT overwrite an explicit choice saved or linked by the user.

#### Scenario: Page after the cutoff
- **WHEN** the user opens the equivalence page with default state on 2027-01-01
- **THEN** the counterpart regime defaults to IR 5% and the page states that LCI, LCA, LIG, CRI and CRA pay 5% IR

#### Scenario: Page before the cutoff
- **WHEN** the user opens the equivalence page with default state on 2026-12-18
- **THEN** the counterpart regime defaults to exempt and the page does not show the transition note

#### Scenario: Switch back to exempt
- **WHEN** the user selects the exempt counterpart regime on 2027-01-01
- **THEN** the calculator converts against the exempt side with zero IR and the page explains that this side means a debênture incentivada or a title issued and settled by 2026-12-31
