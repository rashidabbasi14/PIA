# Tests Directory

This directory contains test files for the PIA (Personal Investment Assistant) application.

## Test Files

### `test_objectid_fix.js`
- **Purpose**: Tests the ObjectId constructor fix in the Investment model
- **Issue Fixed**: TypeError: Class constructor ObjectId cannot be invoked without 'new'
- **Location**: `models/Investment.js` line 283 in `getPortfolioSummary` method

## Running Tests

To run individual test files:
```bash
node tests/test_objectid_fix.js
```

## Test Structure

- Each test file should be self-contained
- Tests should include proper error handling
- Tests should clean up after themselves
- Tests should provide clear success/failure messages