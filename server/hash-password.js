import bcrypt from 'bcryptjs'

if (!process.stdin.isTTY) {
  console.error('Run this command in an interactive terminal so the password can be entered without echo.')
  process.exit(1)
}
process.stdout.write('Admin password (input hidden): ')
process.stdin.setRawMode(true)
process.stdin.setEncoding('utf8')
process.stdin.resume()
let password = ''
for await (const character of process.stdin) {
  if (character === '\u0003') {
    process.stdout.write('\nCancelled.\n')
    process.exit(1)
  }
  if (character === '\r' || character === '\n') break
  if (character === '\u007f' || character === '\b') password = password.slice(0, -1)
  else password += character
}
process.stdin.setRawMode(false)
process.stdin.pause()
process.stdout.write('\n')
if (!password) {
  console.error('Password cannot be empty.')
  process.exit(1)
}
console.log(await bcrypt.hash(password, 12))
