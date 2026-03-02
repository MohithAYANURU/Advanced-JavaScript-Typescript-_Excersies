import { v4 as uuidv4 } from "uuid"

function runSafely(label: string, action: () => void): void {
	try {
		action()
	} catch (error) {
		console.log(`[safe test] ${label}:`, (error as Error).message)
	}
}

// Phase 2: plain "dumb" object with primitive obsession
type DumbOrder = {
	id: string
	customerName: string
	customerEmail: string
	itemName: string
	price: number
	quantity: number
	isClosed: boolean
}

const orderA: DumbOrder = {
	id: "a-1",
	customerName: "Ari",
	customerEmail: "ari@example.com",
	itemName: "Burger",
	price: 8,
	quantity: 2,
	isClosed: false,
}

const orderB: DumbOrder = {
	id: "b-1",
	customerName: "Bea",
	customerEmail: "bea@example.com",
	itemName: "Pasta",
	price: 12,
	quantity: 1,
	isClosed: false,
}

const orderC: DumbOrder = {
	id: "c-1",
	customerName: "Cy",
	customerEmail: "cy@example.com",
	itemName: "Salad",
	price: 6,
	quantity: 3,
	isClosed: true,
}

function dumbOrderTotal(order: DumbOrder): number {
	return order.price * order.quantity
}

function createContactLabel(name: string, email: string): string {
	return `${name} <${email}>`
}

console.log("\\n=== Phase 2: Dumb Objects ===")
console.log("orderA total:", dumbOrderTotal(orderA))
console.log("orderB total:", dumbOrderTotal(orderB))
console.log("orderC total:", dumbOrderTotal(orderC))

// Intentionally broken values that slip through silently.
const brokenNegativePrice: DumbOrder = {
	id: "broken-1",
	customerName: "Dana",
	customerEmail: "dana@example.com",
	itemName: "Steak",
	price: -50,
	quantity: 2,
	isClosed: false,
}
console.log("negative price accepted, total:", dumbOrderTotal(brokenNegativePrice))

// Swapped two string arguments. Runtime still proceeds.
const swappedLabel = createContactLabel("eli@example.com", "Eli")
console.log("swapped string arguments accepted:", swappedLabel)

// Phase 2.b: primitive-only Order type allows impossible values.
type PrimitiveOrder = {
	id: string
	itemName: string
	price: number
	quantity: number
	isCancelled: boolean
}

const primitiveBrokenOrder: PrimitiveOrder = {
	id: "primitive-1",
	itemName: "Soup",
	price: -1,
	quantity: 999999,
	isCancelled: false,
}
console.log("primitive order with impossible values:", primitiveBrokenOrder)

// Phase 3: branded types
type Price = number & { readonly __brand: unique symbol }
type ItemName = string & { readonly __brand: unique symbol }
type Email = string & { readonly __brand: unique symbol }

// Example compile-time protection (kept as comments to keep runtime executable):
// const compileErrorPrice: Price = 5
// const compileErrorEmail: Email = "a@b.com"

// Phase 4: smart constructors for branded types
function makePrice(value: number): Price {
	if (!Number.isFinite(value)) {
		throw new Error("Price must be a finite number")
	}
	if (value < 0) {
		throw new Error("Price cannot be negative")
	}
	return value as Price
}

function makeItemName(value: string): ItemName {
	const normalized = value.trim()
	if (normalized.length === 0) {
		throw new Error("Item name cannot be empty")
	}
	return normalized as ItemName
}

function makeEmail(value: string): Email {
	const normalized = value.trim()
	if (!normalized.includes("@")) {
		throw new Error("Email must include @")
	}
	return normalized as Email
}

console.log("\\n=== Phase 4: Smart Constructors ===")
runSafely("invalid price rejected immediately", () => {
	makePrice(-4)
})

// Phase 5: value object (Money)
type Currency = "USD" | "EUR"

type Money = {
	readonly amount: Price
	readonly currency: Currency
}

function makeMoney(amount: number, currency: Currency): Money {
	return {
		amount: makePrice(amount),
		currency,
	}
}

function addMoney(left: Money, right: Money): Money {
	if (left.currency !== right.currency) {
		throw new Error("Cannot add money with different currencies")
	}
	return makeMoney(Number(left.amount) + Number(right.amount), left.currency)
}

function withAmount(money: Money, nextAmount: number): Money {
	return makeMoney(nextAmount, money.currency)
}

const subtotal = makeMoney(20, "USD")
const tax = makeMoney(2, "USD")
const total = addMoney(subtotal, tax)
const adjustedTotal = withAmount(total, 25)

console.log("\\n=== Phase 5: Value Object ===")
console.log("subtotal:", subtotal)
console.log("tax:", tax)
console.log("total:", total)
console.log("adjusted total (new object):", adjustedTotal)
runSafely("cannot add different currencies", () => {
	addMoney(makeMoney(5, "USD"), makeMoney(5, "EUR"))
})

// Phase 6: entity (Order)
type OrderId = string & { readonly __brand: unique symbol }
type Quantity = number & { readonly __brand: unique symbol }
type OrderStatus = "OPEN" | "CANCELLED" | "COMPLETED"

type OrderItem = {
	readonly name: ItemName
	readonly price: Price
	readonly quantity: Quantity
}

type OrderEvent =
	| { type: "OrderCreated"; payload: { orderId: OrderId } }
	| { type: "ItemAdded"; payload: { orderId: OrderId; item: OrderItem } }
	| { type: "OrderCancelled"; payload: { orderId: OrderId; reason: string } }
	| { type: "OrderCompleted"; payload: { orderId: OrderId } }

type Observer<T> = (event: T) => void

type OrderEntity = {
	readonly id: OrderId
	readonly customerEmail: Email
	readonly status: OrderStatus
	readonly items: readonly OrderItem[]
	readonly observers: readonly Observer<OrderEvent>[]
}

function makeOrderId(value: string): OrderId {
	return value as OrderId
}

function makeQuantity(value: number): Quantity {
	if (!Number.isInteger(value) || value <= 0) {
		throw new Error("Quantity must be a positive integer")
	}
	return value as Quantity
}

function makeOrderItem(name: string, price: number, quantity: number): OrderItem {
	return {
		name: makeItemName(name),
		price: makePrice(price),
		quantity: makeQuantity(quantity),
	}
}

function notify(order: OrderEntity, event: OrderEvent): void {
	for (const observer of order.observers) {
		observer(event)
	}
}

function createOrder(customerEmail: string): OrderEntity {
	const order: OrderEntity = {
		id: makeOrderId(uuidv4()),
		customerEmail: makeEmail(customerEmail),
		status: "OPEN",
		items: [],
		observers: [],
	}
	notify(order, { type: "OrderCreated", payload: { orderId: order.id } })
	return order
}

function subscribe(order: OrderEntity, observer: Observer<OrderEvent>): OrderEntity {
	return {
		...order,
		observers: [...order.observers, observer],
	}
}

function unsubscribe(order: OrderEntity, observer: Observer<OrderEvent>): OrderEntity {
	return {
		...order,
		observers: order.observers.filter((existing) => existing !== observer),
	}
}

function addItem(order: OrderEntity, item: OrderItem): OrderEntity {
	if (order.status !== "OPEN") {
		throw new Error("Cannot add item to a non-open order")
	}
	const nextOrder: OrderEntity = {
		...order,
		items: [...order.items, item],
	}
	notify(nextOrder, { type: "ItemAdded", payload: { orderId: nextOrder.id, item } })
	return nextOrder
}

function cancelOrder(order: OrderEntity, reason: string): OrderEntity {
	if (order.status !== "OPEN") {
		throw new Error("Only open orders can be cancelled")
	}
	const nextOrder: OrderEntity = {
		...order,
		status: "CANCELLED",
	}
	notify(nextOrder, { type: "OrderCancelled", payload: { orderId: nextOrder.id, reason } })
	return nextOrder
}

function completeOrder(order: OrderEntity): OrderEntity {
	if (order.status !== "OPEN") {
		throw new Error("Only open orders can be completed")
	}
	if (order.items.length === 0) {
		throw new Error("Cannot complete an order with no items")
	}
	const nextOrder: OrderEntity = {
		...order,
		status: "COMPLETED",
	}
	notify(nextOrder, { type: "OrderCompleted", payload: { orderId: nextOrder.id } })
	return nextOrder
}

function logAudit(event: OrderEvent): void {
	console.log("[audit log]", event.type)
}

function sendMockEmail(kind: "cancelled" | "completed", to: Email): void {
	console.log(`[mock email] ${kind} notification sent to ${to}`)
}

function updateKitchenScreen(orderId: OrderId, message: string): void {
	console.log(`[kitchen screen] ${orderId}: ${message}`)
}

function trackAnalytics(event: OrderEvent): void {
	console.log("[analytics] event captured:", event.type)
}

console.log("\\n=== Phase 6 + 7: Entity + Observer Pattern ===")
let liveOrder = createOrder("customer@example.com")

const consoleObserver: Observer<OrderEvent> = (event) => {
	console.log("[console observer]", event.type, event.payload)
}

const auditObserver: Observer<OrderEvent> = (event) => {
	logAudit(event)
	trackAnalytics(event)
}

const emailObserver: Observer<OrderEvent> = (event) => {
	if (event.type === "OrderCancelled") {
		sendMockEmail("cancelled", liveOrder.customerEmail)
	}
	if (event.type === "OrderCompleted") {
		sendMockEmail("completed", liveOrder.customerEmail)
	}
}

const uiObserver: Observer<OrderEvent> = (event) => {
	console.log("[ui observer] update label for event:", event.type)
	if (event.type === "ItemAdded") {
		updateKitchenScreen(event.payload.orderId, "New item added")
	}
}

liveOrder = subscribe(liveOrder, consoleObserver)
liveOrder = subscribe(liveOrder, auditObserver)
liveOrder = subscribe(liveOrder, emailObserver)
liveOrder = subscribe(liveOrder, uiObserver)

liveOrder = addItem(liveOrder, makeOrderItem("Pizza", 15, 2))
liveOrder = unsubscribe(liveOrder, emailObserver)
liveOrder = cancelOrder(liveOrder, "Customer changed mind")

console.log("final order state:", liveOrder)
console.log("\\nTwo orders with same data are different entities because each has unique OrderId.")

console.log("\\n=== Safe Invalid Data Tests (No Crash) ===")
runSafely("invalid email during order creation", () => {
	createOrder("not-an-email")
})
runSafely("invalid item data", () => {
	makeOrderItem("", -20, 0)
})
runSafely("cannot complete an empty order", () => {
	const emptyOrder = createOrder("empty@example.com")
	completeOrder(emptyOrder)
})
runSafely("cannot add item to cancelled order", () => {
	addItem(liveOrder, makeOrderItem("Fries", 4, 1))
})

