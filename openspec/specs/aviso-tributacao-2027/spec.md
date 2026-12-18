# aviso-tributacao-2027 Specification

## Purpose

Shows a date-aware banner announcing Lei nº 15.588/2026 and the transition to the 5% IR regime before it takes effect on 1º de janeiro de 2027.

## Requirements

### Requirement: Transition banner before 2027
While the current local calendar date is on or after 2026-12-16 and before 2027-01-01, the app SHALL show an app-wide banner on every page. The banner text SHALL be in Brazilian Portuguese, SHALL NOT contain em dashes, and SHALL state that from 2027-01-01 LCI, LCA, LIG, CRI and CRA pay 5% IR, that titles issued and settled by 2026-12-31 remain exempt, that debêntures incentivadas remain exempt, and SHALL cite Lei nº 15.588/2026. The banner SHALL include a link to the IR section of "Como calculamos".

#### Scenario: Banner during the transition
- **WHEN** the user opens the app on 2026-12-18
- **THEN** every page shows the banner with the 2027 effective date, the five affected types, the grandfathering rule, the exemption for incentivized debentures and the law number

#### Scenario: Banner on the last day before the change
- **WHEN** the user opens the app on 2026-12-31
- **THEN** the banner is shown

#### Scenario: Banner link
- **WHEN** the user clicks the link in the banner
- **THEN** the IR section of "Como calculamos" opens

#### Scenario: Banner accessibility
- **WHEN** a screen reader reads the banner
- **THEN** the banner is exposed as a named region with readable text and an accessible link, not conveyed by color alone

### Requirement: Banner hidden outside the transition
The app SHALL NOT show the transition banner before 2026-12-16 or on or after 2027-01-01.

#### Scenario: Banner after the change takes effect
- **WHEN** the user opens the app on 2027-01-01
- **THEN** the banner is not shown and the calculators use the 5% IR regime

#### Scenario: Banner before publication
- **WHEN** the current local date is 2026-12-15
- **THEN** the banner is not shown
