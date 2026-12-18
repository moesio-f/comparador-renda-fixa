## MODIFIED Requirements

### Requirement: Supported asset types and tax defaults
The system SHALL support the asset types CDB, LCI, LCA, LIG, LF, CRI, CRA, DEB, Tesouro Direto and Renda Variável. Each type SHALL set a default tax regime based on the investment start date: CDB, LF, DEB comum and Tesouro Direto are taxed by the regressive IR table; DEB incentivada and Renda Variável are exempt for individuals (pessoa física) regardless of date; LCI, LCA, LIG, CRI and CRA are exempt when the investment starts on or before 2026-12-31 and use the fixed 5% IR regime when it starts on or after 2027-01-01. DEB SHALL expose an "incentivada" flag that switches its regime to exempt, and that exemption SHALL continue after 2027. Renda Variável SHALL be exempt without a flag. The investment start date SHALL be the current local calendar date for the comparator and for the primary phase of a simulator asset, and the asset's maturity date for the reinvestment phase.

#### Scenario: LCA defaults to exempt
- **WHEN** the user adds an LCA on 2026-12-31
- **THEN** the system computes it with zero IR and zero IOF

#### Scenario: Incentivized debenture
- **WHEN** the user adds a DEB and marks it as incentivada on 2027-06-01
- **THEN** the system computes it with zero IR

#### Scenario: Common debenture
- **WHEN** the user adds a DEB without the incentivada flag on 2027-06-01
- **THEN** the system applies the regressive IR table

#### Scenario: RV defaults to exempt
- **WHEN** the user adds a Renda Variável asset on 2027-06-01
- **THEN** the system computes it with zero IR and zero IOF regardless of holding period

## ADDED Requirements

### Requirement: Fixed 5% IR on LCI, LCA, LIG, CRI and CRA from 2027
For an asset of type LCI, LCA, LIG, CRI or CRA whose investment starts on or after 2027-01-01, the system SHALL apply IR of 5% on a positive gain, withheld at source in a definitive manner, with no regressive bracket depending on holding period. The system SHALL apply zero IOF and zero custody fee to these types. A non-positive gain SHALL pay no IR. The result SHALL report the 5% rate as the asset's IR rate.

#### Scenario: Short holding still pays 5%
- **WHEN** an LCA bought on 2027-01-01 is redeemed after 10 calendar days with a gain
- **THEN** the system applies 5% IR on the gain and no IOF

#### Scenario: Long holding stays at 5%
- **WHEN** an LCI bought on 2027-01-01 is held for 730 calendar days with a gain
- **THEN** the IR rate is 5%, not the 15% bracket of the regressive table

#### Scenario: No gain
- **WHEN** a CRI bought on 2027-01-01 has a zero or negative gross gain
- **THEN** the IR is zero

#### Scenario: Cutoff date
- **WHEN** an LCA starts on 2026-12-31 and another starts on 2027-01-01 with the same rate and term
- **THEN** the first is exempt and the second pays 5% IR

#### Scenario: Incentivized debenture is not covered
- **WHEN** a DEB marked as incentivada starts on 2027-01-01
- **THEN** its IR is zero
