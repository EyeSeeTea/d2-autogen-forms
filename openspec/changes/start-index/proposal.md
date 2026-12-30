## Why

The form numbers tabs by position, so the first tab is always 1. A data set that contains only one tab of a larger form cannot keep the original numbers. Validation rules are shared between both data sets and their messages mention the original numbers, for example "2.4.1 cannot be greater than 2.3.2", so users see numbers that do not match the form.

## Goals

-   Let a data set set the number of its first tab.
-   Keep the current numbers for data sets without the new option.

## Non-goals

-   Set a number for each tab or section.
-   Change the position indicator (`1/1`) of the tab navigation bar.

## What Changes

-   New optional data set option `startIndex` (integer, 1 or more, default 1).
-   The number applies to tab titles, section titles and question labels, on screen and in print.

## Compatibility

The option is optional and defaults to 1. Existing configurations do not change.

## Rollback plan

Revert the commit. The form ignores a stored `startIndex` and numbers the first tab as 1 again.
