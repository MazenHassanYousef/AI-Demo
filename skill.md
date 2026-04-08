---
name: automation-best-practices
description: Use this skill when creating or updating test automation code. Enforces stable locators, POM, JSON test data, env-based URLs, and dynamic data generation.
---

# Automation Best Practices

## Selector strategy
- Prefer unique, stable attributes in locators.
- Use XPath only when needed.
- Avoid brittle XPath based on text, indexes, or long DOM paths.
- Prefer:
    - `data-testid`
    - `id`
    - `name`
    - `aria-label`
    - other unique attributes
- If XPath is required, keep it short and resilient.

## Page Object Model
- Use POM for all UI automation.
- Keep locators and actions inside page classes.
- Keep assertions in test files or dedicated assertion helpers.
- Do not mix page actions and test logic in the same class.

## Test data
- Read reusable test data from JSON files.
- Do not hardcode values that may change.
- Use fixtures or data providers when multiple data sets are needed.

## Environment configuration
- Read base URLs and environment-specific values from `.env` files.
- Never hardcode environment URLs in test code.
- Support different values for dev, qa, staging, and prod-like environments.

## Dynamic data
- Use generated data for values that do not need to be static.
- Examples:
    - random email
    - random name
    - unique username
    - timestamp-based identifiers
- Use static data only when the scenario requires exact fixed values.

## Code quality
- Keep code readable and reusable.
- Prefer maintainable patterns over quick shortcuts.
- Follow existing framework conventions.
