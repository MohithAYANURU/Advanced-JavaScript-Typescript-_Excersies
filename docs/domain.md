# Restaurant Order Domain

## Domain Choice
This project models a **restaurant order lifecycle**.

## Ubiquitous Language
- `Order`: a customer request containing items.
- `OrderItem`: one menu item with price and quantity.
- `OrderId`: unique identity for each order.
- `OrderStatus`: `OPEN`, `CANCELLED`, or `COMPLETED`.

## Business Rules
1. Price cannot be negative and must be a finite number.
2. Item name cannot be empty.
3. Email must contain `@`.
4. Quantity must be a positive integer.
5. An order can be completed only if it is `OPEN` and has at least one item.
6. An order can be cancelled only if it is `OPEN`.
7. You cannot add items to a non-open order.
8. Money values can only be added when currencies match.

## How Rules Are Reflected in Code
- Smart constructors enforce validity:
  - `makePrice`
  - `makeItemName`
  - `makeEmail`
  - `makeQuantity`
- Branded types prevent primitive mixups:
  - `Price`, `Email`, `ItemName`, `Quantity`, `OrderId`
- Entity invariants are enforced in transition functions:
  - `addItem`, `cancelOrder`, `completeOrder`
- Value object logic is centralized in:
  - `Money`, `makeMoney`, `addMoney`
- Observer pattern decouples side effects from domain state changes:
  - `notify`, `subscribe`, `unsubscribe`
  - Observers call mock integrations (`logAudit`, `sendMockEmail`, `updateKitchenScreen`, `trackAnalytics`)

## Error-Handling Strategy
Invalid/impossible inputs are tested with `runSafely(...)` and `try/catch` behavior so the app logs the error and continues without crashing.
