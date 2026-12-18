# ajuda-formulas Specification

## Purpose

Documents in the app how each number is calculated and where each input comes from, so the user can audit any result.

## Requirements

### Requirement: Help section
The app SHALL provide a "Como calculamos" section, in Portuguese, covering: indexer accrual formulas, the regressive IR table, the fixed 5% IR regime for LCI, LCA, LIG, CRI and CRA from 2027-01-01 with definitive withholding and zero IOF and custody, the transition rule that titles issued and settled by 2026-12-31 remain exempt, the exemption of debêntures incentivadas, the IOF table, the custody fee, the exact and shortcut equivalence formulas between the regressive IR table and both the exempt counterpart and the fixed 5% counterpart, breakeven inflation, business-day counting with its fallback, portfolio simulation with reinvestment, and the data sources with their series codes.

#### Scenario: Open help
- **WHEN** the user opens "Como calculamos"
- **THEN** the page lists each formula with a worked example using the current CDI, including the regressive IR table and the fixed 5% IR regime

#### Scenario: Open help before 2027
- **WHEN** the user opens the IR section on 2026-12-18
- **THEN** the page states that LCI, LCA, LIG, CRI and CRA are exempt until 2026-12-31 and will pay 5% IR from 2027-01-01

#### Scenario: Open help from 2027
- **WHEN** the user opens the IR section on 2027-01-01
- **THEN** the page states that LCI, LCA, LIG, CRI and CRA pay 5% IR, that titles issued and settled by 2026-12-31 remain exempt and that debêntures incentivadas remain exempt

#### Scenario: Open equivalence help for 5% regime
- **WHEN** the user opens the equivalence help section on 2027-01-01
- **THEN** the page shows the conversion formula against the fixed 5% counterpart, including the 0,95 kept factor and the absence of IOF on that side

#### Scenario: Open simulator help
- **WHEN** the user opens the simulator help section
- **THEN** the page explains that each asset accumulates at its primary rate until maturity and at its reinvestment rate thereafter, that the portfolio value is the sum of all assets at each month, and that each phase uses the tax rules of its own start date

### Requirement: Contextual links
Each method marker, source label and the exact and shortcut values SHALL link to the matching part of the help section.

#### Scenario: Click the approximation marker
- **WHEN** the user clicks "Dias úteis aproximados (252/365)" on a result
- **THEN** the help section opens at the business-day counting entry

### Requirement: Live status in help
The help section SHALL show the current state of each data source: fetched (with date), cached (with date), manual or unavailable.

#### Scenario: Calendar on fallback
- **WHEN** BrasilAPI failed for 2028
- **THEN** the help section states that terms reaching 2028 use the 252/365 approximation

### Requirement: Language and style
All UI text SHALL be in Brazilian Portuguese, use Brazilian number formatting (comma as decimal separator, dot as thousands separator, "R$" prefix) and SHALL NOT contain em dashes.

#### Scenario: Number formatting
- **WHEN** the app displays ten thousand reais and a rate of eleven point seven percent
- **THEN** the values read "R$ 10.000,00" and "11,71%"
