import React, { createContext, useState, useContext, useEffect } from "react";
import toast from "react-hot-toast";

// Create context
const AuthContext = createContext();

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

// AuthProvider component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  // Load user from localStorage on mount
  useEffect(() => {
    const loadUser = () => {
      try {
        const storedUser = localStorage.getItem("user");
        const storedToken = localStorage.getItem("token");
        
        console.log("Loading user from storage:", { 
          storedUser: storedUser ? "exists" : "null", 
          storedToken: storedToken ? "exists" : "null" 
        });
        
        if (storedUser && storedToken) {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
          console.log("User loaded:", parsedUser.name);
        } else {
          // If token is missing but user exists, clear user
          if (storedUser && !storedToken) {
            console.log("Token missing, clearing user");
            localStorage.removeItem("user");
          }
          // If user is missing but token exists, clear token
          if (!storedUser && storedToken) {
            console.log("User missing, clearing token");
            localStorage.removeItem("token");
          }
        }
      } catch (error) {
        console.error("Error loading user:", error);
        localStorage.removeItem("user");
        localStorage.removeItem("token");
      } finally {
        setLoading(false);
        setInitialized(true);
      }
    };
    
    loadUser();
  }, []);

  // Register new user
  const register = async (userData) => {
    setLoading(true);
    try {
      // Get existing users
      const existingUsers = JSON.parse(localStorage.getItem("users") || "[]");
      
      // Check if email already exists
      if (existingUsers.some(u => u.email === userData.email)) {
        toast.error("Email already registered");
        setLoading(false);
        return { success: false, error: "Email already exists" };
      }

      // Create new user
      const newUser = {
        id: Date.now().toString(),
        name: userData.fullName,
        email: userData.email,
        phone: userData.phone || "",
        companyName: userData.companyName || "",
        role: userData.role || "operator",
        department: userData.department || "production",
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.fullName)}&background=6366F1&color=fff&bold=true&size=128`,
        joinDate: new Date().toISOString().split('T')[0]
      };

      // Store user with password
      const userWithPassword = {
        ...newUser,
        password: userData.password
      };

      existingUsers.push(userWithPassword);
      localStorage.setItem("users", JSON.stringify(existingUsers));

      toast.success("Registration successful! Please login.");
      setLoading(false);
      return { success: true };
    } catch (error) {
      console.error("Registration error:", error);
      toast.error("Registration failed. Please try again.");
      setLoading(false);
      return { success: false, error: "Registration failed" };
    }
  };

  // Login user
  const login = async (email, password) => {
    setLoading(true);
    try {
      console.log("Login attempt for:", email);
      
      // Get all users
      const users = JSON.parse(localStorage.getItem("users") || "[]");
      console.log("Users found:", users.length);
      
      // For demo purposes - auto-create demo user if doesn't exist
      if (email === "demo@smartstitch.com" && password === "Demo@123") {
        const demoUser = {
          id: "demo_" + Date.now(),
          name: "Demo User",
          email: "demo@smartstitch.com",
          phone: "9876543210",
          companyName: "Demo Garments",
          role: "admin",
          department: "management",
          avatar: "https://ui-avatars.com/api/?name=Demo+User&background=6366F1&color=fff&bold=true&size=128",
          joinDate: new Date().toISOString().split('T')[0]
        };

        // Check if demo user exists in users list
        const demoExists = users.some(u => u.email === "demo@smartstitch.com");
        if (!demoExists) {
          const demoUserWithPassword = {
            ...demoUser,
            password: "Demo@123"
          };
          users.push(demoUserWithPassword);
          localStorage.setItem("users", JSON.stringify(users));
        }

        // Create token
        const token = "demo_token_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9);
        
        // Store in localStorage
        localStorage.setItem("user", JSON.stringify(demoUser));
        localStorage.setItem("token", token);
        
        // Update state
        setUser(demoUser);
        
        toast.success(`Welcome back, ${demoUser.name}!`);
        setLoading(false);
        return { success: true, user: demoUser };
      }
      
      // Find user with matching email and password
      const foundUser = users.find(u => u.email === email && u.password === password);
      
      if (foundUser) {
        console.log("User found:", foundUser.name);
        
        // Create user object without password
        const { password: _, ...userWithoutPassword } = foundUser;
        
        // Create token
        const token = "token_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9);
        
        // Store in localStorage
        localStorage.setItem("user", JSON.stringify(userWithoutPassword));
        localStorage.setItem("token", token);
        
        // Update state
        setUser(userWithoutPassword);
        
        toast.success(`Welcome back, ${userWithoutPassword.name}!`);
        setLoading(false);
        return { success: true, user: userWithoutPassword };
      } else {
        console.log("User not found or invalid password");
        toast.error("Invalid email or password");
        setLoading(false);
        return { success: false, error: "Invalid credentials" };
      }
    } catch (error) {
      console.error("Login error:", error);
      toast.error("Login failed. Please try again.");
      setLoading(false);
      return { success: false, error: "Login failed" };
    }
  };

  // Demo login (quick access)
  const demoLogin = async () => {
    return login("demo@smartstitch.com", "Demo@123");
  };

  // Logout user
  const logout = () => {
    console.log("Logging out");
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    toast.success("Logged out successfully");
  };

  // Update user profile
  const updateUser = (updatedData) => {
    try {
      const users = JSON.parse(localStorage.getItem("users") || "[]");
      const userIndex = users.findIndex(u => u.id === user.id);
      
      if (userIndex !== -1) {
        // Update user in users list
        users[userIndex] = { ...users[userIndex], ...updatedData };
        localStorage.setItem("users", JSON.stringify(users));
        
        // Update current user
        const { password, ...updatedUserWithoutPassword } = users[userIndex];
        setUser(updatedUserWithoutPassword);
        localStorage.setItem("user", JSON.stringify(updatedUserWithoutPassword));
        
        toast.success("Profile updated successfully");
        return { success: true };
      }
    } catch (error) {
      console.error("Update user error:", error);
      toast.error("Failed to update profile");
      return { success: false };
    }
  };

  // Context value
  const value = {
    user,
    login,
    register,
    demoLogin,
    logout,
    updateUser,
    loading,
    initialized,
    isAuthenticated: !!user
  };

  console.log("AuthProvider state:", { 
    isAuthenticated: !!user, 
    user: user?.email,
    loading,
    initialized 
  });

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;