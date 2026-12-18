## ADDED Requirements

### Requirement: Tax badge reflects regime
Each asset SHALL show a tax badge with the regime applied to it: "Isento" when exempt, "IR 5%" when under the fixed 5% regime, and "Tributado" when under the regressive IR table. The badge SHALL update when the current date crosses 2026-12-31 or when the asset type or incentivada flag changes.

#### Scenario: LCA badge before the cutoff
- **WHEN** the current date is 2026-12-31 and the comparator has an LCA
- **THEN** the LCA badge reads "Isento"

#### Scenario: LCA badge from 2027
- **WHEN** the current date is 2027-01-01 and the comparator has an LCA
- **THEN** the LCA badge reads "IR 5%"

#### Scenario: Regressive and exempt badges
- **WHEN** the comparator has a CDB and a DEB marked as incentivada on 2027-01-01
- **THEN** the CDB badge reads "Tributado" and the DEB badge reads "Isento"
