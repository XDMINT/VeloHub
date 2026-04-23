export interface AuthSessionResponse {
  token: string
  userId: string
  isRegistered: boolean
}

export interface RegisterRequest {
  email: string
  password: string
}

export interface LoginRequest {
  email: string
  password: string
}


