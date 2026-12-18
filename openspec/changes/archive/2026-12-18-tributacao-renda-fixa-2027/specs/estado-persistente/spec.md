## ADDED Requirements

### Requirement: Persist equivalence counterpart regime
The equivalence counterpart regime (exempt or IR 5%) SHALL be saved with the calculator inputs, restored on the next visit and encoded in the copied link. A saved or linked state without this field SHALL use the default for the current date: exempt before 2027-01-01 and IR 5% on or after 2027-01-01.

#### Scenario: Restore chosen counterpart regime
- **WHEN** the user selects the exempt counterpart regime on 2027-01-01, closes the tab and opens the app again
- **THEN** the equivalence calculator still has the exempt counterpart regime selected

#### Scenario: Share link carries counterpart regime
- **WHEN** the user clicks "Copiar link" on the equivalence page with the IR 5% counterpart regime selected
- **THEN** the clipboard holds a URL that reproduces the counterpart regime and shows "Link copiado"

#### Scenario: Old saved state after the cutoff
- **WHEN** the user opens a saved state or link created before this field existed on 2027-01-01
- **THEN** the equivalence calculator uses the IR 5% counterpart regime

#### Scenario: Old saved state before the cutoff
- **WHEN** the user opens a saved state or link created before this field existed on 2026-12-18
- **THEN** the equivalence calculator uses the exempt counterpart regime
