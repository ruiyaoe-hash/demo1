import { User, UsersData } from '@/types/user';
import * as api from '@/services/supabaseService';

const CURRENT_USER_KEY = 'math-hero-current-user';

// 获取当前用户ID（从localStorage）
const getCurrentUserId = (): string | null => {
  return localStorage.getItem(CURRENT_USER_KEY);
};

// 设置当前用户ID
const setCurrentUserId = (userId: string | null): void => {
  if (userId) {
    localStorage.setItem(CURRENT_USER_KEY, userId);
  } else {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
};

// 从API Profile转换为本地User类型
const profileToUser = (profile: api.Profile): User => ({
  id: profile.id,
  name: profile.name,
  avatar: profile.avatar,
  createdAt: new Date(profile.created_at).getTime(),
  lastActiveAt: new Date(profile.last_active_at).getTime(),
});

// 创建新用户
export const createUser = async (name: string, avatar: string): Promise<User | null> => {
  const profile = await api.createProfile(name, avatar);
  if (!profile) return null;
  
  const user = profileToUser(profile);
  setCurrentUserId(user.id);
  return user;
};

// 选择用户
export const selectUser = async (userId: string): Promise<void> => {
  setCurrentUserId(userId);
  await api.updateProfileLastActive(userId);
};

// 获取当前用户
export const getCurrentUser = (): User | null => {
  // 返回缓存的用户数据
  const cached = sessionStorage.getItem('current-user-data');
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch {
      return null;
    }
  }
  return null;
};

// 设置当前用户缓存
export const setCurrentUserCache = (user: User | null): void => {
  if (user) {
    sessionStorage.setItem('current-user-data', JSON.stringify(user));
  } else {
    sessionStorage.removeItem('current-user-data');
  }
};

// 获取所有用户
export const getAllUsers = async (): Promise<User[]> => {
  const profiles = await api.getAllProfiles();
  return profiles.map(profileToUser);
};

// 删除用户
export const deleteUser = async (userId: string): Promise<void> => {
  await api.deleteProfile(userId);
  
  const currentId = getCurrentUserId();
  if (currentId === userId) {
    setCurrentUserId(null);
    setCurrentUserCache(null);
  }
};

// 退出登录
export const logoutUser = (): void => {
  setCurrentUserId(null);
  setCurrentUserCache(null);
};

// 检查并加载当前用户
export const loadCurrentUser = async (): Promise<User | null> => {
  const userId = getCurrentUserId();
  if (!userId) return null;
  
  const profiles = await api.getAllProfiles();
  const profile = profiles.find(p => p.id === userId);
  
  if (profile) {
    const user = profileToUser(profile);
    setCurrentUserCache(user);
    return user;
  }
  
  // 用户不存在，清除缓存
  setCurrentUserId(null);
  setCurrentUserCache(null);
  return null;
};

// 兼容性：获取用户数据（同步版本，用于快速检查）
export const getUsersData = (): UsersData => {
  const currentUserId = getCurrentUserId();
  const cachedUser = getCurrentUser();
  
  return {
    users: cachedUser ? [cachedUser] : [],
    currentUserId,
  };
};

// 更新用户信息
export const updateUser = async (userId: string, updates: Partial<Pick<User, 'name' | 'avatar'>>): Promise<void> => {
  // 这个功能暂时不需要实现
  console.log('Update user:', userId, updates);
};
