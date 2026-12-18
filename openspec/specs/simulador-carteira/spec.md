# simulador-carteira Specification

## Purpose

Lets the user simulate a portfolio of multiple assets over a shared horizon, with per-asset reinvestment after maturity, aggregating net returns and taxes into a stacked chart and summary.

## Requirements

### Requirement: Manage simulator assets
The user SHALL be able to add, edit, duplicate and remove assets in the simulator, independently from the comparator. Each asset SHALL have: a name (optional, defaulting to type and rate), type (including Renda Variável), primary indexer, primary rate, invested amount, maturity date, reinvestment indexer, and reinvestment rate. The reinvestment indexer and rate SHALL default to the primary values when the asset is created or the primary values change, but the user SHALL be able to override them independently.

#### Scenario: Add a CDB with reinvestment
- **WHEN** the user adds a CDB at 110% do CDI, R$ 10.000, maturing in 3 years, with reinvestment at 100% do CDI
- **THEN** the asset appears in the list, its maturity date is 3 years from today, and the reinvestment fields default to 100% do CDI

#### Scenario: Reinvestment follows primary rate
- **WHEN** the user changes the primary indexer from % do CDI to IPCA + and sets the primary rate to 6%
- **THEN** the reinvestment indexer changes to IPCA + and the reinvestment rate changes to 6%, unless the user previously overrode them

#### Scenario: Duplicate a simulator asset
- **WHEN** the user duplicates a simulator asset
- **THEN** a copy appears below it with the same primary and reinvestment fields, ready to edit

### Requirement: Shared horizon
The simulator SHALL accept a horizon in years, separate from individual asset maturities. The horizon SHALL default to 5 years. The system SHALL project all assets to the horizon end date, using reinvestment rates for the period between each asset's maturity and the horizon.

#### Scenario: Default horizon
- **WHEN** the user opens the simulator with no saved state
- **THEN** the horizon is set to 5 years from today

#### Scenario: Change horizon
- **WHEN** the user changes the horizon from 5 to 10 years
- **THEN** the chart and summary recompute with the new end date, extending reinvestment periods for all assets

### Requirement: Portfolio aggregation
The system SHALL compute each asset's net value at every month from today to the horizon, using the primary indexer and rate until maturity and the reinvestment indexer and rate from maturity to the horizon. The portfolio value at each month SHALL be the sum of all asset net values.

#### Scenario: Asset matures before horizon
- **WHEN** a CDB at 110% do CDI matures in year 3 of a 10-year horizon, with reinvestment at 100% do CDI
- **THEN** the portfolio value for months 1-36 uses the primary rate, and for months 37-120 it compounds the maturity proceeds at 100% do CDI

#### Scenario: Asset matures at horizon
- **WHEN** an asset's maturity equals or exceeds the horizon
- **THEN** the asset uses only its primary rate for the entire projection

### Requirement: Stacked area chart
The system SHALL display a stacked area chart showing each asset's contribution to the total portfolio value over time. The top of the stack SHALL represent the total portfolio value. Hovering over a point SHALL show the date, the total portfolio value, and each asset's individual contribution at that date.

#### Scenario: Chart with three assets
- **WHEN** the portfolio has three assets with different maturities
- **THEN** the chart shows three colored bands whose heights sum to the total portfolio value at each month

#### Scenario: Asset matures and reinvests
- **WHEN** an asset matures mid-horizon
- **THEN** its band continues past maturity, now growing at the reinvestment rate, and the area remains visually continuous

### Requirement: Portfolio summary
The system SHALL display aggregated portfolio metrics at the horizon: total invested, gross value, net value, net gain, total IR paid, total IOF paid, total custody fees, and annualized portfolio return. The annualized return SHALL be the single rate on a 252 business-day basis that, applied to the total invested over the horizon business days, yields the total net value.

#### Scenario: Summary with two assets
- **WHEN** the portfolio has R$ 10.000 in a CDB and R$ 20.000 in an LCI, both maturing within the horizon
- **THEN** the summary shows R$ 30.000 invested, and the net value, gain, IR, IOF, custody, and annualized return are the sums across both assets at the horizon

#### Scenario: IOF column hidden when no asset pays IOF
- **WHEN** every asset in the portfolio has a term of 30 days or more
- **THEN** the IOF line in the summary is hidden

### Requirement: Renda Variável asset type
The simulator SHALL offer "Renda Variável" (RV) as an asset type. RV SHALL be exempt from IR and IOF. RV SHALL use the same five indexers as other asset types, with the rate representing the user's estimated net return.

#### Scenario: Add Renda Variável with IPCA+ estimate
- **WHEN** the user adds a Renda Variável asset with IPCA + 5%, R$ 15.000, maturing at the horizon
- **THEN** the asset is computed as exempt, using IPCA projection plus 5% spread, with zero IR and zero IOF

#### Scenario: RV is exempt
- **WHEN** a Renda Variável asset has a holding period under 180 days
- **THEN** the result shows zero IR and zero IOF regardless of the holding period

### Requirement: Recompute on change
The system SHALL recompute the portfolio series, chart, and summary when any asset field, the horizon, or any indicator changes, without a submit button.

#### Scenario: Edit reinvestment rate
- **WHEN** the user changes the reinvestment rate of an asset from 100% to 95% do CDI
- **THEN** the chart and summary update immediately

### Requirement: Empty state
With no assets, the simulator SHALL show an empty state inviting the user to add the first asset.

#### Scenario: First visit
- **WHEN** the user opens the simulator with no saved assets and no URL state
- **THEN** the page shows an empty state with an "Adicionar ativo" button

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
