import type { DomainEvent } from "../../domain/events/events.js"

export const saveToDatabaseMock = (event: DomainEvent): void => {
	console.log("[database mock] persisted event:", event.type, event.payload)
}
