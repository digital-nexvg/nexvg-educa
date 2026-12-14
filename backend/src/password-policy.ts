export function isValidPasswordLength(password: string): boolean {
  return Array.from(password).length >= 8 && password.length <= 256
}
