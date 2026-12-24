## ADDED Requirements

### Requirement: Configurable number of the first tab

The form SHALL number the first tab with the data set option `startIndex` and SHALL number the next tabs from there. Section titles and question labels SHALL use the number of their tab. When `startIndex` is absent, the first tab SHALL be number 1. The numbers SHALL be the same on screen and in print.

#### Scenario: startIndex is absent

-   **WHEN** a data set has `"showIndex": true` and no `startIndex`
-   **THEN** the first tab is `1` and its first numbered section is `1.1`

#### Scenario: startIndex is 2

-   **WHEN** a data set has `"showIndex": true` and `"startIndex": 2`
-   **THEN** the first tab is `2`, its first numbered section is `2.1` and the first question of that section is `2.1.1`
-   **AND** the second tab is `3`

#### Scenario: Section without numbers

-   **WHEN** a data set has `"startIndex": 2` and a section has `"showIndex": false`
-   **THEN** the title of that section has no number

### Requirement: Valid startIndex values

The configuration SHALL accept only integers greater than or equal to 1 in `startIndex`.

#### Scenario: Invalid value

-   **WHEN** a data set has `"startIndex": 0`, `"startIndex": 1.5` or `"startIndex": "2"`
-   **THEN** the configuration is not valid
