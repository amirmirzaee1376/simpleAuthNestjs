export interface PasswordHasherContract {
  hash(password: string): Promise<string>

  compare(password: string, passwordHash: string): Promise<boolean>
}