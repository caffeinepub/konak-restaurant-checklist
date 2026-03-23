# Konak Restaurant Checklist

## Current State
- Opening/Closing checklists with bool items and fridge temperature sliders
- Hot Holding page with 5 food items and temperature recording
- Export page downloads a plain text (.txt) file
- No way to edit/add/remove checklist items

## Requested Changes (Diff)

### Add
- PDF export using jsPDF + jspdf-autotable: neat section headers (Konak Restaurant logo-style title, date range, section tables for Opening Checks, Closing Checks, Hot Holding)
- New "Manage Checklists" page accessible from the Home page (settings/gear icon or menu button)
- Manage page allows: edit label, delete, and add new items for Opening/Closing bool checks and Hot Holding food items. Fridge/freezer items are fixed (temperature sliders) and shown as read-only.
- Custom items stored in localStorage, falling back to defaults if none saved

### Modify
- ExportPage: replace downloadTextFile with PDF generation using jsPDF, include properly formatted tables per section with column headers (Date/Time, Staff, Item statuses, temperatures)
- ChecklistPage: read bool items from localStorage (customisable), fridge items remain hardcoded
- HotHoldingPage: read food items from localStorage (customisable)
- HomePage: add "Manage" button (settings icon)
- App.tsx: add "manage" page route

### Remove
- Text file (.txt) export logic

## Implementation Plan
1. Install jspdf and jspdf-autotable packages
2. Create ManageChecklistPage.tsx with localStorage-based CRUD for bool check items and hot holding items
3. Update ExportPage.tsx to generate PDF with section headers and tables
4. Update ChecklistPage.tsx to read bool items from localStorage
5. Update HotHoldingPage.tsx to read food items from localStorage
6. Update HomePage.tsx to add Manage button
7. Update App.tsx to add manage route
