import type { DomainEvent } from "../../domain/events/events.js"

export type Observer = (event: DomainEvent) => void

export const observers: Observer[] = []

export const registerObserver = (observer: Observer): void => {
	observers.push(observer)
}

export const notifyObservers = (event: DomainEvent): void => {
	for (const observer of observers) {
		observer(event)
	}
}

export const clearObservers = (): void => {
	observers.length = 0
}
