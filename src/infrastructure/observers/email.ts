export const sendEmailMock = (to: string, subject: string, body: string): void => {
	console.log(`[email mock] to=${to} subject=${subject}`)
	console.log(body)
}
