# estado-persistente Specification

## Purpose

Keeps the user's assets and manual indicator values between visits and lets them share a comparison as a link, with no server.

## Requirements

### Requirement: Save to browser storage
The system SHALL save the comparador assets, simulator assets and horizon, the inputs of each calculator and manual indicator overrides to browser storage on every change, and SHALL restore them on the next visit. If browser storage is unavailable, the app SHALL work without persistence.

#### Scenario: Restore on return
- **WHEN** the user adds two assets, closes the tab and opens the app again
- **THEN** the two assets appear with the same fields

#### Scenario: Storage blocked
- **WHEN** the browser blocks storage access
- **THEN** the app works normally and starts empty on each visit

#### Scenario: Restore simulator on return
- **WHEN** the user adds two simulator assets with a 10-year horizon, closes the tab and opens the app again
- **THEN** the two simulator assets and the 10-year horizon appear with the same fields

### Requirement: Shareable link
The system SHALL offer a "Copiar link" action that encodes the current page inputs (comparator, simulator, equivalence, or breakeven) into the URL and copies it to the clipboard. The link SHALL carry manual indicator overrides but SHALL NOT carry fetched indicator values.

#### Scenario: Copy link
- **WHEN** the user clicks "Copiar link" on the comparador
- **THEN** the clipboard holds a URL that reproduces the asset list and shows a confirmation "Link copiado"

#### Scenario: Copy simulator link
- **WHEN** the user clicks "Copiar link" on the simulator
- **THEN** the clipboard holds a URL that reproduces the simulator assets and horizon and shows "Link copiado"

### Requirement: URL takes priority
When the app opens with state in the URL, the system SHALL load that state instead of the saved state, and SHALL ask before overwriting the saved state with it.

#### Scenario: Open a shared link
- **WHEN** the user opens a shared link while having saved assets of their own
- **THEN** the app shows the linked assets and a prompt "Substituir sua comparação salva por esta?"

#### Scenario: Malformed link
- **WHEN** the URL state cannot be decoded
- **THEN** the app ignores it, loads the saved state and shows "Link inválido"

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
