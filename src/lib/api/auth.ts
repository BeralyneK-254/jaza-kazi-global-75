// Minimal Auth API client for freelancer-focused endpoints
// Uses native fetch; no env vars per project constraints

export const AUTH_BASE_URL = "https://rk-auth-service.devsinkenya.com";

// Shared types
export interface LocationDTO {
  city: string
  region: string
  country: string
  postal_code: string
}

export interface PortfolioEntryDTO {
  title: string
  description: string
  url: string
  created_at?: string // ISO string
}

export interface UserDTO {
  user_id: number
  full_name: string
  email: string
  is_email_verified: boolean
  msisdn: string
  is_msisdn_verified: boolean
  role: number
  sub_role: number
  account_status: number
  created_at?: string
  updated_at?: string
  location?: LocationDTO
  portfolio?: PortfolioEntryDTO[]
  skills?: string[]
  is_available?: boolean
  bio?: string
  job_preferences?: string[]
  is_profile_complete?: boolean
  company?: any
}

export interface LoginResponse {
  token: string
  user: UserDTO
  refresh_token: string
}

// Helpers
function authHeaders(token?: string) {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const t = token || localStorage.getItem("authToken") || undefined;
  if (t) headers["Authorization"] = `Bearer ${t}`;
  return headers;
}

async function handle<ResponseT>(res: Response): Promise<ResponseT> {
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const message = data?.message || data?.error || res.statusText;
    throw new Error(message);
  }
  return data as ResponseT;
}

// Auth endpoints
export async function loginUser(email_or_msisdn: string, password: string): Promise<LoginResponse> {
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/login`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ email_or_msisdn, password }),
  });
  const data = await handle<any>(res);
  
  // Map the API response to our expected format
  const mappedUser: UserDTO = {
    user_id: data.user.userId,
    full_name: data.user.fullName,
    email: data.user.email,
    is_email_verified: data.user.isEmailVerified,
    msisdn: data.user.msisdn,
    is_msisdn_verified: data.user.isMsisdnVerified,
    role: data.user.role === "ROLE_CLIENT" ? 2 : data.user.role === "ROLE_FREELANCER" ? 3 : 1,
    sub_role: 0,
    account_status: data.user.accountStatus === "PENDING" ? 0 : 1,
    location: data.user.location,
    portfolio: data.user.portfolio,
    skills: data.user.skills,
    is_available: data.user.isAvailable,
    bio: data.user.bio,
    job_preferences: data.user.jobPreferences
  };

  const loginResponse: LoginResponse = {
    token: data.token,
    user: mappedUser,
    refresh_token: data.refreshToken
  };

  // Persist tokens and user data
  localStorage.setItem("authToken", loginResponse.token);
  localStorage.setItem("refreshToken", loginResponse.refresh_token);
  localStorage.setItem("authUser", JSON.stringify(loginResponse.user));
  
  return loginResponse;
}

export interface RegisterFreelancerPayload {
  full_name: string
  email?: string
  msisdn?: string
  password: string
  location: LocationDTO
  portfolio?: PortfolioEntryDTO[]
  skills?: string[]
  bio?: string
}

export async function registerFreelancer(payload: RegisterFreelancerPayload) {
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/register`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  return handle<{ user: UserDTO; message: string }>(res);
}

export async function getUserProfile(user_id: number) {
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/profile/${user_id}`, {
    headers: authHeaders(),
  });
  return handle<{ user: UserDTO } | UserDTO>(res);
}

export interface UpdateProfilePayload {
  user_id: number
  full_name?: string
  email?: string
  msisdn?: string
  location?: LocationDTO
  skills?: string[]
  bio?: string
  is_available?: boolean
  sub_role?: number
}

export async function updateUserProfile(payload: UpdateProfilePayload) {
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/profile/${payload.user_id}`, {
    method: "PATCH",
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  return handle<{ user: UserDTO; message: string }>(res);
}

export async function sendEmailVerificationCode(email: string) {
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/send-email-verification`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ email }),
  });
  return handle<{ message: string }>(res);
}

export async function sendPhoneVerificationCode(msisdn: string) {
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/send-phone-verification`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ msisdn }),
  });
  return handle<{ message: string }>(res);
}

export async function verifyEmail(user_id: number, verification_code: string) {
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/verify-email`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ user_id, verification_code }),
  });
  return handle<{ message: string }>(res);
}

export async function verifyPhone(user_id: number, otp: string) {
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/verify-phone`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ user_id, otp }),
  });
  return handle<{ message: string }>(res);
}

export async function requestPasswordReset(email_or_msisdn: string) {
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/request-password-reset`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ email_or_msisdn }),
  });
  return handle<{ message: string }>(res);
}

export async function resetPassword(user_id: number, reset_code: string, new_password: string) {
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/reset-password`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ user_id, reset_code, new_password }),
  });
  return handle<{ message: string }>(res);
}

export async function registerClient(payload: RegisterFreelancerPayload) {
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/register-clients`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  return handle<{ user: UserDTO; message: string }>(res);
}

// Profile update interfaces
export interface UpdateFreelancerProfilePayload {
  user_id: number
  full_name?: string
  bio?: string
  skills?: string[]
  is_available?: boolean
  sub_role?: string
  location?: LocationDTO
  portfolio?: PortfolioEntryDTO[]
}

export interface UpdateClientProfilePayload {
  user_id: number
  client_type: "INDIVIDUAL" | "ORGANIZATION"
  company_name?: string
  company_description?: string
  job_preferences?: string[]
  service_interests?: string[]
}

// Update freelancer profile
export async function updateFreelancerProfile(payload: UpdateFreelancerProfilePayload) {
  const token = localStorage.getItem('authToken')
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/profile/${payload.user_id}`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify(payload)
  })
  return handle<{ user: UserDTO; message: string }>(res)
}

// Update client profile
export async function updateClientProfile(payload: UpdateClientProfilePayload) {
  const token = localStorage.getItem('authToken')
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/client-profile/${payload.user_id}`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify(payload)
  })
  const data = await handle<any>(res)
  
  // Map the API response to our expected format
  const mappedUser: UserDTO = {
    user_id: data.user.userId,
    full_name: data.user.fullName,
    email: data.user.email,
    is_email_verified: data.user.isEmailVerified,
    msisdn: data.user.msisdn,
    is_msisdn_verified: data.user.isMsisdnVerified,
    role: data.user.role === "ROLE_CLIENT" ? 2 : data.user.role === "ROLE_FREELANCER" ? 1 : 0,
    sub_role: data.user.subRole,
    account_status: data.user.accountStatus,
    created_at: data.user.createdAt,
    updated_at: data.user.updatedAt,
    location: data.user.location,
    portfolio: data.user.portfolio || [],
    skills: data.user.skills || [],
    is_available: data.user.isAvailable,
    bio: data.user.bio,
    job_preferences: data.user.jobPreferences || [],
    is_profile_complete: data.user.isProfileComplete,
    company: data.user.company
  }
  
  return {
    user: mappedUser,
    company: data.company,
    message: data.message
  }
}

// Get client profile with company information
export async function getClientProfile(user_id: number) {
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/client-profile/${user_id}`, {
    headers: authHeaders(),
  });
  return handle<{ user: UserDTO; company?: { name: string; description: string } }>(res);
}

export function logout() {
  localStorage.removeItem("authToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("authUser");
}
