## MODIFIED Requirements

### Requirement: Supported asset types and tax defaults
The system SHALL support the asset types CDB, LCI, LCA, LIG, LF, CRI, CRA, DEB, Tesouro Direto and Renda Variável. Each type SHALL set a default tax regime: CDB, LF, DEB comum and Tesouro Direto are taxed by the regressive IR table, and LCI, LCA, LIG, CRI, CRA, DEB incentivada and Renda Variável are exempt for individuals (pessoa física). DEB SHALL expose an "incentivada" flag that switches its regime to exempt. Renda Variável SHALL be exempt without a flag.

#### Scenario: LCA defaults to exempt
- **WHEN** the user adds an LCA
- **THEN** the system computes it with zero IR and zero IOF

#### Scenario: Incentivized debenture
- **WHEN** the user adds a DEB and marks it as incentivada
- **THEN** the system computes it with zero IR

#### Scenario: Common debenture
- **WHEN** the user adds a DEB without the incentivada flag
- **THEN** the system applies the regressive IR table

#### Scenario: RV defaults to exempt
- **WHEN** the user adds a Renda Variável asset
- **THEN** the system computes it with zero IR and zero IOF regardless of holding period
