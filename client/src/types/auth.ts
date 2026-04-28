export interface AuthSessionResponse {
  token: string
  refreshToken: string
  userId: string
  isRegistered?: boolean
  registered?: boolean
}

export interface RegisterRequest {
  email: string
  password: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RefreshTokenRequest {
  refreshToken: string
}


