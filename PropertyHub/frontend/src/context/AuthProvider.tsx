
import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  loginUser,
  getCurrentUser,
  logoutUser,
  type User,
} from "../services/authService";

import { AuthContext } from "./AuthContext";

const AuthProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem("access_token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
      } catch (error) {
        console.error("Session restoration failed:", error);
        logoutUser();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    void restoreSession();
  }, []);

  const login = async (
    username: string,
    password: string
  ): Promise<User> => {
    const response = await loginUser({
      username,
      password,
    });

    setUser(response.user);

    return response.user;
  };

  const logout = () => {
    logoutUser();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
