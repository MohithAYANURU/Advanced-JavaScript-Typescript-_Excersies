import { logError } from "./logger.js"

//============================================================================
// EXERCISE 6: Temporal Logic Error - Operating Hours
//
// ANTI-PATTERN: Representing domain-specific time concepts as raw numbers.
// Two problems: (1) invalid values (25, -5) are accepted, and (2) the
// business logic for "is the restaurant open?" is wrong for overnight spans.
//
// DDD FIX: Encapsulate the concept of "operating hours" in a Value Object
// that owns its own validation AND its own logic.
//
// HINT - Value Object with behavior:
//   type Hour = number & { readonly __brand: unique symbol }
//   function createHour(h: number): Hour {
//       if (!Number.isInteger(h) || h < 0 || h > 23)
//           throw new Error("Hour must be 0-23")
//       return h as Hour
//   }
//
//   class OperatingHours {
//       private constructor(
//           public readonly opens: Hour,
//           public readonly closes: Hour,
//       ) {}
//
//       static create(opens: number, closes: number): OperatingHours {
//           return new OperatingHours(createHour(opens), createHour(closes))
//       }
//
//       isOpenAt(hour: Hour): boolean {
//           // Handles midnight crossover correctly
//           if (this.opens <= this.closes) {
//               return hour >= this.opens && hour < this.closes
//           }
//           return hour >= this.opens || hour < this.closes
//       }
//   }
//
// KEY INSIGHT: In DDD, domain logic lives inside the domain objects, not in
// external utility functions. OperatingHours knows how to answer "am I open?"
// because that question is part of its domain responsibility.
// ============================================================================

export function exercise6_TemporalLogic() {
    type Hour = number & { readonly __brand: unique symbol }

    function createHour(h: number): Hour {
        if (!Number.isInteger(h) || h < 0 || h > 23)
            throw new Error("Hour must be 0-23")
        return h as Hour
    }

    class OperatingHours {
        private constructor(
            public readonly opens: Hour,
            public readonly closes: Hour,
        ) {}

        static create(opens: number, closes: number): OperatingHours {
            return new OperatingHours(createHour(opens), createHour(closes))
        }

        isOpenAt(hour: Hour): boolean {
            // Handles midnight crossover correctly
            // If opening is 22 and closing is 6, it's open if hour >= 22 OR hour < 6
            if (this.opens <= this.closes) {
                return hour >= this.opens && hour < this.closes
            }
            return hour >= this.opens || hour < this.closes
        }
    }

    type Restaurant = {
        name: string
        hours: OperatingHours
    }

    
    try {
        const restaurant: Restaurant = {
            name: "Joe's Diner",
            hours: OperatingHours.create(22, 6), // Opens 10 PM, Closes 6 AM
        }

        const testHour = createHour(2) 
        const isOpenCalculated = restaurant.hours.isOpenAt(testHour)

        if (!isOpenCalculated) {
            logError(6, "Operating hours logic broken for overnight restaurants", {
                restaurant: restaurant.name,
                testHour,
                isOpenCalculated,
                issue: "Simple comparison fails when hours cross midnight!",
            })
        } else {
            console.log(`Success: ${restaurant.name} is correctly open at ${testHour}:00`)
        }
    } catch (error) {
        logError(6, "Unexpected error in overnight test", { error: (error as Error).message })
    }

    
    try {
        const brokenRestaurant = {
            name: "Broken Cafe",
            hours: OperatingHours.create(25, -5), // Should throw here
        }
    } catch (error) {
        logError(6, "Invalid hours accepted without validation", {
            error: (error as Error).message,
            issue: "Hours should be 0-23 only!",
        })
    }

    // TODO: Replace the raw numbers with an OperatingHours Value Object.
    // Move the isOpen logic INSIDE the Value Object so it correctly handles
    // overnight spans and rejects invalid hours at construction time.
}


exercise6_TemporalLogic();