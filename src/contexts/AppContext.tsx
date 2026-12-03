import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from '../services/api';

export interface AuthUser {
  id?: number;
  email: string;
  full_name: string;
  role: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  description?: string;
  business_owner?: string;
  technical_owner?: string;
  organization?: string;
}

interface AppContextType {
  user: AuthUser | null;
  authLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  projects: ProjectItem[];
  selectedProjectId: string;
  setSelectedProjectId: (id: string) => void;
  removeProject: (id: string) => void;
  refreshProjects: () => Promise<void>;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const saved = localStorage.getItem('xbom_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('PRJ-001');
  const [globalSearch, setGlobalSearch] = useState<string>('');

  const refreshProjects = async () => {
    try {
      const list = await api.projects();
      setProjects(list);
    } catch {
      // ignore if not authenticated yet
    }
  };

  const removeProject = (id: string) => {
    setProjects((currentProjects) => currentProjects.filter((project) => project.id !== id));
  };

  useEffect(() => {
    const token = localStorage.getItem('xbom_token');
    if (!token) {
      setAuthLoading(false);
      return;
    }
    api
      .me()
      .then((u) => {
        setUser(u);
        localStorage.setItem('xbom_user', JSON.stringify(u));
        return refreshProjects();
      })
      .catch(() => {
        localStorage.removeItem('xbom_token');
        localStorage.removeItem('xbom_user');
        setUser(null);
      })
      .finally(() => setAuthLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.login(email, password);
    localStorage.setItem('xbom_token', res.access_token);
    localStorage.setItem('xbom_user', JSON.stringify(res.user));
    setUser(res.user);
    await refreshProjects();
  };

  const register = async (fullName: string, email: string, password: string) => {
    const res = await api.register(fullName, email, password);
    localStorage.setItem('xbom_token', res.access_token);
    localStorage.setItem('xbom_user', JSON.stringify(res.user));
    setUser(res.user);
    await refreshProjects();
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch {
      // still clear client session even if network call fails
    }
    localStorage.removeItem('xbom_token');
    localStorage.removeItem('xbom_user');
    setUser(null);
  };

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        login,
        register,
        logout,
        projects,
        selectedProjectId,
        setSelectedProjectId,
        removeProject,
        refreshProjects,
        globalSearch,
        setGlobalSearch,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
