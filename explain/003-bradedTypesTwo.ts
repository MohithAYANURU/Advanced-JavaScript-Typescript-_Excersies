/*  USER REGISTRATION   */

import { error } from "console"

// TODO: 4. Branded Types to prevent accidental misuse of the createUser function with raw strings, enhancing type safety in the restaurant domain.
type Brand<K, T> = K & { __brand: T }

export type Name= Brand<string, "Name">
export type Email=Brand<string, "Email">
export type Phone=Brand<string, "Phone">
export type Password=Brand<string, "Password">


// TODO: 1. Type checks
type User = {
	name: Name
	email: Email
	phone: Phone
	password: Password
}

const createUser = (
	name: any,
	email: Email,
	phone: Phone,
	password: Password,
): User => {
	return {
		name,
		email,
		phone,
		password,
	}
}
// CAREFUL ! This function is very flexible but also very error-prone. It accepts any strings !


/*
/*
/*
/*
/*
/*
/*
/*
/*
/*
/*
/********/



// TODO: 2. Validation checks (Factory Functions) return Phone Type with a simple string (weak validation)
export const makePhone = (value: string): Phone => {
	const phoneRegex = /^0[1-9]\d{8}$/;
	if (!phoneRegex.test(value)) throw new Error("Phone number must be 10 digits")
		return value as Phone;
	}


export const makeEmail = (value: string): Email => {
	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
	if (!emailRegex.test(value)) throw new Error("Invalid email format")
		return value as Email;
	}


export const makePassword=(value: string):Password =>{
	if (value.length <8) throw new Error("Password must be at least 8 characters long")
		return value as Password
	}

export const makeName=(value: string):Name =>{
	if (value.length <2 || value.length >50) throw new Error("Name must be between 2 and 50 characters long")
		return value as Name
}
// TODO: 3. try-catch blocks around the calls to createPhone to handle potential validation errors gracefully, ensuring that the application can respond appropriately to invalid inputs without crashing.
const UserSecurity=( rawName: any, rawEmail: any, rawPhone: any, rawPassword: any) =>{
	try{
		const user= createUser(
			makeName(rawName),
			makeEmail(rawEmail),
			makePhone(rawPhone),
			makePassword(rawPassword)
		)
		console.table(user)
	}		
	catch(error){
		if (error instanceof Error){
			console.error("User creation failed:", error.message)
		}}
	}
			
/*  manual tests   */
const newUser = createUser(
	true,
	makeEmail("alice@example.com"),
	makePhone("secret123"),
	makePassword("123-456-7890"),
)


const testUser= UserSecurity(
	newUser.name,
	newUser.email,
	newUser.phone,
	newUser.password
)
console.table(testUser)

/*

-----   Factory Functions  -----
const makeName()
const makeEmail()
const makePhone()
const makePassword()

*/

// Validation Rules for createUser:
// - name: Must be a non-empty string, typically 2-50 characters, no special characters except spaces/hyphens
// - email: Must follow valid email format (local@domain.tld), cannot be empty
// - phone: Already validated by createPhone factory (French format: 10 digits, valid prefix)
// - socialSecurityNumber: Must follow a specific format (depends on country - length, structure, checksum)
//   * Could be validated as a Value Object similar to Phone
//   * Should not be stored as plain string in production (PII/security concern)
// - All fields: Should check for null/undefined
// - Business rule: User must have unique email (typically checked against database)

// Branded Types:
// - Name: string & { readonly __brand: unique symbol }
// - Email: string & { readonly __brand: unique symbol }
// - Phone: string & { readonly __brand: unique symbol }
// - Password: string & { readonly __brand: unique symbol }
// - SocialSecurityNumber: string & { readonly __brand: unique symbol }