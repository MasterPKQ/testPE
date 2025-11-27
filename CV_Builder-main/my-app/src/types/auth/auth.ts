export interface LoginPayload {
  // Accept either username or email as the identifier
  username: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  // Keep email but allow username to be added later
  username: string;
  password: string;
}

export interface AuthResponse {
  result: {
    token: string;
    authenticated: boolean;
  }
  code: number;
  message: string;
}

export interface UserInfoResponse {
  result: {
    id: string;
    username: string;
    email: string;
    fisrtName: string;
    lastName?: string;
    dob?: string;
    avatar?: string;
    roles: string[];
  }
  code: number;
  message: string;
}