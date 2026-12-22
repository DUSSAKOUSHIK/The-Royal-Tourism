import { randomBytes, scryptSync } from 'node:crypto'
import { createInterface } from 'node:readline/promises'
const rl = createInterface({ input: process.stdin, output: process.stdout })
const pw = (await rl.question('Choose an admin password (12 characters or more): ')).trim(); rl.close()
if (pw.length < 12) { console.error('Too short. Use at least 12 characters.'); process.exit(1) }
const salt = randomBytes(16).toString('hex')
console.log(`\nSet this on your server, and keep it private:\n\nADMIN_PASSWORD_HASH=${salt}:${scryptSync(pw, salt, 64).toString('hex')}\n`)
