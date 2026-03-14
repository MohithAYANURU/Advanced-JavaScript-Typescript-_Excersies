import { v4 as uuidv4 } from "uuid"

import type { DomainEvent } from "../events/events.js"
import type { Product } from "./product.js"
import type {
	ProductId,
	ProductName,
	PriceNumber,
	Quantity,
	StockLevel,
} from "./types.js"

const createProductId = (): ProductId => uuidv4() as ProductId

const createProductName = (value: string): ProductName => {
	const normalized = value.trim()
	if (normalized.length === 0) {
		throw new Error("Product name cannot be empty")
	}
	return normalized as ProductName
}

export const createPrice = (value: number): PriceNumber => {
	if (!Number.isFinite(value)) {
		throw new Error("Price must be a finite number")
	}
	if (value < 0) {
		throw new Error("Price cannot be negative")
	}
	return value as PriceNumber
}

export const createQuantity = (value: number): Quantity => {
	if (!Number.isInteger(value)) {
		throw new Error("Quantity must be a whole number")
	}
	if (value <= 0) {
		throw new Error("Quantity must be greater than zero")
	}
	return value as Quantity
}

export const createStockLevel = (value: number): StockLevel => {
	if (!Number.isInteger(value)) {
		throw new Error("Stock level must be a whole number")
	}
	if (value < 0) {
		throw new Error("Stock level cannot be negative")
	}
	return value as StockLevel
}

type ProductResult = {
	readonly product: Product
	readonly events: DomainEvent[]
}

export const createProduct = (input: {
	name: string
	price: number
	initialStock: number
}): ProductResult => {
	const product: Product = {
		id: createProductId(),
		name: createProductName(input.name),
		price: createPrice(input.price),
		stock: createStockLevel(input.initialStock),
	}

	return {
		product,
		events: [
			{
				type: "ProductCreated",
				occurredAt: new Date(),
				payload: {
					productId: product.id,
					name: product.name,
					initialStock: product.stock,
				},
			},
		],
	}
}

export const reduceStock = (
	product: Product,
	requestedQuantity: number,
): ProductResult => {
	const quantity = createQuantity(requestedQuantity)
	const currentStock = Number(product.stock)
	const nextStockValue = currentStock - Number(quantity)

	if (nextStockValue < 0) {
		throw new Error("Cannot reduce stock below zero")
	}

	const nextProduct: Product = {
		...product,
		stock: createStockLevel(nextStockValue),
	}

	const events: DomainEvent[] = [
		{
			type: "StockReduced",
			occurredAt: new Date(),
			payload: {
				productId: product.id,
				quantity,
				remaining: nextProduct.stock,
			},
		},
	]

	if (Number(nextProduct.stock) === 0) {
		events.push({
			type: "StockExhausted",
			occurredAt: new Date(),
			payload: {
				productId: nextProduct.id,
				name: nextProduct.name,
			},
		})
	}

	return {
		product: nextProduct,
		events,
	}
}
