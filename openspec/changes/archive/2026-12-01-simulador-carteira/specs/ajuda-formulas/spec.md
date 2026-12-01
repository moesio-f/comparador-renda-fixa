## MODIFIED Requirements

### Requirement: Help section
The app SHALL provide a "Como calculamos" section, in Portuguese, covering: indexer accrual formulas, the IR table, the IOF table, the custody fee, the exact and shortcut equivalence formulas, breakeven inflation, business-day counting with its fallback, portfolio simulation with reinvestment, and the data sources with their series codes.

#### Scenario: Open help
- **WHEN** the user opens "Como calculamos"
- **THEN** the page lists each formula with a worked example using the current CDI

#### Scenario: Open simulator help
- **WHEN** the user opens the simulator help section
- **THEN** the page explains that each asset accumulates at its primary rate until maturity and at its reinvestment rate thereafter, and that the portfolio value is the sum of all assets at each month
