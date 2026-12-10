
import api from "./api";

export interface LoginData {
  username: string;
  password: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
}

export interface TokenResponse {
  user: User;
  access: string;
  refresh: string;
}


export const loginUser = async (
  data: LoginData
): Promise<TokenResponse> => {
  const response = await api.post<TokenResponse>(
    "/auth/login/",
    {
      username_or_email: data.username,
      password: data.password,
    }
  );

  localStorage.setItem("access_token", response.data.access);
  localStorage.setItem("refresh_token", response.data.refresh);

  return response.data;
};


export const getCurrentUser = async (): Promise<User> => {
  const response = await api.get<User>("/auth/me/");
  return response.data;
};

export const logoutUser = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
};
