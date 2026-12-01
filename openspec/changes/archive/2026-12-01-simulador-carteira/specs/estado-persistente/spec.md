## MODIFIED Requirements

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
