## ADDED Requirements

### Requirement: Tax regime per phase
Each simulator phase SHALL use the tax rules of its own start date. The primary phase starts today; the reinvestment phase starts on the asset's maturity date. A reinvestment in LCI, LCA, LIG, CRI or CRA that starts on or after 2027-01-01 SHALL pay 5% IR on its gain even when the primary phase started in 2026 and was exempt. Incentivized debentures and Renda Variável SHALL remain exempt in both phases.

#### Scenario: Primary exempt, reinvestment taxed
- **WHEN** on 2026-12-18 a user adds an LCA maturing on 2028-01-01 with a 2030 horizon and reinvestment in the same type
- **THEN** the primary phase is exempt and the reinvestment phase pays 5% IR on its gain

#### Scenario: Both phases taxed from 2027
- **WHEN** on 2027-01-01 a user adds an LCA with a maturity in 2029 and a horizon in 2031
- **THEN** both the primary and reinvestment phases pay 5% IR

#### Scenario: Incentivized debenture stays exempt after reinvestment
- **WHEN** a DEB marked as incentivada matures in 2028 and is reinvested in the same asset until 2030
- **THEN** both phases have zero IR
