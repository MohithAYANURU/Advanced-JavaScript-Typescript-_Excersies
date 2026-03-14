import type {
	ProductId,
	ProductName,
	Quantity,
	StockLevel,
} from "../product/types.js"

type EventBase<TType extends string, TPayload> = {
	readonly type: TType
	readonly occurredAt: Date
	readonly payload: TPayload
}

export type ProductCreatedEvent = EventBase<
	"ProductCreated",
	{
		productId: ProductId
		name: ProductName
		initialStock: StockLevel
	}
>

export type StockReducedEvent = EventBase<
	"StockReduced",
	{
		productId: ProductId
		quantity: Quantity
		remaining: StockLevel
	}
>

export type StockExhaustedEvent = EventBase<
	"StockExhausted",
	{
		productId: ProductId
		name: ProductName
	}
>

export type DomainEvent =
	| ProductCreatedEvent
	| StockReducedEvent
	| StockExhaustedEvent
