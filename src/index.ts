import {
	createPrice,
	createProduct,
	createStockLevel,
	reduceStock,
} from "./domain/product/factories.js"
import type { DomainEvent } from "./domain/events/events.js"
import {
	notifyObservers,
	registerObserver,
} from "./infrastructure/observers/observer.js"
import { sendEmailMock } from "./infrastructure/observers/email.js"
import { saveToDatabaseMock } from "./infrastructure/observers/database.js"

const runSafely = (label: string, action: () => void): void => {
	try {
		action()
	} catch (error) {
		console.log(`[safe test] ${label}:`, (error as Error).message)
	}
}

const dispatch = (events: DomainEvent[]): void => {
	for (const event of events) {
		notifyObservers(event)
	}
}

registerObserver((event) => {
	console.log("[observer] event:", event.type, event.payload)
	saveToDatabaseMock(event)
})

registerObserver((event) => {
	if (event.type === "StockExhausted") {
		sendEmailMock(
			"purchasing@example.com",
			"Re-order needed",
			`Product "${event.payload.name}" is out of stock.`,
		)
	}
})

console.log("=== Product lifecycle demo ===")
let { product: espressoBeans, events } = createProduct({
	name: "Espresso Beans",
	price: 18,
	initialStock: 3,
})
dispatch(events)

;({ product: espressoBeans, events } = reduceStock(espressoBeans, 1))
dispatch(events)

;({ product: espressoBeans, events } = reduceStock(espressoBeans, 2))
dispatch(events)
console.log("final product state:", espressoBeans)

console.log("\\n=== Safe invalid data tests ===")
runSafely("negative price rejected", () => {
	createPrice(-5)
})
runSafely("invalid stock level", () => {
	createStockLevel(-1)
})
runSafely("overselling prevented", () => {
	reduceStock(espressoBeans, 1)
})
