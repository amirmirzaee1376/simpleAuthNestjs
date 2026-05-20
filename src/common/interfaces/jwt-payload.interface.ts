export type AccessTokenPayload = {
  sub: string
  email: string
  username: string
}

export type AuthenticatedUser = {
  id: string
  email: string
  username: string
}