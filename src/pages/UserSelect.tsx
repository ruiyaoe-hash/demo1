import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Rocket, Star, Heart, Zap, Flame, Sparkles, Trash2, ChevronRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { User, avatarOptions } from '@/types/user';
import { getAllUsers, createUser, selectUser, deleteUser, loadCurrentUser, setCurrentUserCache } from '@/utils/userStorage';
import { cn } from '@/lib/utils';

// 图标映射
const iconMap: Record<string, React.FC<{ className?: string }>> = {
  rocket: Rocket,
  star: Star,
  heart: Heart,
  zap: Zap,
  flame: Flame,
  sparkles: Sparkles,
};

const UserSelect = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState('1');

  useEffect(() => {
    const init = async () => {
      // 检查是否已有当前用户
      const currentUser = await loadCurrentUser();
      if (currentUser) {
        navigate('/', { replace: true });
        return;
      }
      
      // 加载所有用户
      const allUsers = await getAllUsers();
      setUsers(allUsers);
      setIsLoading(false);
    };
    
    init();
  }, [navigate]);

  const handleCreateUser = async () => {
    if (!newUserName.trim() || isSubmitting) return;
    
    setIsSubmitting(true);
    const user = await createUser(newUserName.trim(), selectedAvatar);
    
    if (user) {
      setCurrentUserCache(user);
      setIsCreating(false);
      setNewUserName('');
      setSelectedAvatar('1');
      navigate('/', { replace: true });
    }
    setIsSubmitting(false);
  };

  const handleSelectUser = async (user: User) => {
    await selectUser(user.id);
    setCurrentUserCache(user);
    navigate('/', { replace: true });
  };

  const handleDeleteUser = async (userId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('确定要删除这个用户吗？所有学习记录将被清除。')) {
      await deleteUser(userId);
      const allUsers = await getAllUsers();
      setUsers(allUsers);
    }
  };

  const getAvatarIcon = (avatarId: string, size: 'sm' | 'md' | 'lg' = 'md') => {
    const avatar = avatarOptions.find(a => a.id === avatarId);
    if (!avatar) return null;
    const IconComponent = iconMap[avatar.emoji];
    const sizeClass = size === 'sm' ? 'w-5 h-5' : size === 'lg' ? 'w-8 h-8' : 'w-6 h-6 sm:w-8 sm:h-8';
    return IconComponent ? <IconComponent className={cn(sizeClass, 'text-white')} /> : null;
  };

  const getAvatarColor = (avatarId: string) => {
    const avatar = avatarOptions.find(a => a.id === avatarId);
    return avatar?.color || 'from-violet-500 to-purple-600';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 sm:w-12 sm:h-12 text-primary animate-spin mx-auto mb-4" />
          <p className="text-body sm:text-body-lg text-muted-foreground">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 stars-bg opacity-30" />
      <div className="absolute inset-0 spotlight" />
      <div className="absolute inset-0 gradient-mesh" />
      
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 safe-top safe-bottom">
        {/* Logo & Title */}
        <div className="text-center mb-8 sm:mb-12 animate-slide-up">
          <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-2xl sm:rounded-3xl gradient-primary glow-primary mb-4 sm:mb-6">
            <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
          </div>
          <h1 className="text-headline-lg sm:text-display-lg text-foreground mb-2 sm:mb-3">
            数学小勇士
          </h1>
          <p className="text-body sm:text-body-lg text-muted-foreground px-4">
            选择或创建你的角色，开始数学冒险
          </p>
        </div>

        {/* User Cards */}
        <div className="w-full max-w-2xl space-y-3 sm:space-y-4 mb-6 sm:mb-8 px-2">
          {users.map((user, index) => (
            <button
              key={user.id}
              onClick={() => handleSelectUser(user)}
              className={cn(
                'w-full glass rounded-xl sm:rounded-2xl p-4 sm:p-5 flex items-center gap-3 sm:gap-4',
                'transition-all duration-300 active:scale-[0.98] touch-target',
                'animate-slide-up group',
              )}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Avatar */}
              <div className={cn(
                'w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl flex items-center justify-center bg-gradient-to-br flex-shrink-0',
                getAvatarColor(user.avatar)
              )}>
                {getAvatarIcon(user.avatar)}
              </div>

              {/* Info */}
              <div className="flex-1 text-left min-w-0">
                <h3 className="text-title sm:text-title-lg text-foreground mb-0.5 sm:mb-1 truncate">{user.name}</h3>
                <p className="text-tiny sm:text-caption text-muted-foreground">
                  上次学习: {new Date(user.lastActiveAt).toLocaleDateString()}
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-9 h-9 sm:w-10 sm:h-10 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                  onClick={(e) => handleDeleteUser(user.id, e)}
                >
                  <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                </Button>
                <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </button>
          ))}

          {users.length === 0 && (
            <div className="text-center py-8 sm:py-12 animate-slide-up">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-secondary/50 flex items-center justify-center mx-auto mb-4">
                <Rocket className="w-10 h-10 sm:w-12 sm:h-12 text-muted-foreground" />
              </div>
              <p className="text-body sm:text-body-lg text-muted-foreground mb-2">还没有用户</p>
              <p className="text-caption sm:text-body text-muted-foreground">创建一个新角色开始学习吧！</p>
            </div>
          )}
        </div>

        {/* Create User Button */}
        <Dialog open={isCreating} onOpenChange={setIsCreating}>
          <DialogTrigger asChild>
            <Button
              size="lg"
              className="h-12 sm:h-14 px-6 sm:px-8 rounded-full gradient-primary text-white font-semibold text-body-lg sm:text-title hover-lift glow-sm animate-slide-up touch-target"
              style={{ animationDelay: '0.3s' }}
            >
              <Plus className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
              创建新角色
            </Button>
          </DialogTrigger>
          <DialogContent className="glass border-0 max-w-[90vw] sm:max-w-md mx-4 rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-title-lg sm:text-headline text-center">创建新角色</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-5 sm:space-y-6 py-3 sm:py-4">
              {/* Name Input */}
              <div>
                <label className="text-tiny sm:text-caption text-muted-foreground mb-2 block">角色名称</label>
                <Input
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="输入你的名字..."
                  className="h-11 sm:h-12 bg-secondary/50 border-0 text-body-lg sm:text-title rounded-xl"
                  maxLength={12}
                  disabled={isSubmitting}
                />
              </div>

              {/* Avatar Selection */}
              <div>
                <label className="text-tiny sm:text-caption text-muted-foreground mb-2 sm:mb-3 block">选择头像</label>
                <div className="grid grid-cols-6 gap-2 sm:gap-3">
                  {avatarOptions.map((avatar) => {
                    const IconComponent = iconMap[avatar.emoji];
                    return (
                      <button
                        key={avatar.id}
                        onClick={() => setSelectedAvatar(avatar.id)}
                        disabled={isSubmitting}
                        className={cn(
                          'w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl flex items-center justify-center bg-gradient-to-br transition-all duration-200 touch-target',
                          avatar.color,
                          selectedAvatar === avatar.id 
                            ? 'ring-2 ring-primary ring-offset-2 ring-offset-background scale-110' 
                            : 'opacity-60 hover:opacity-100 active:scale-95'
                        )}
                      >
                        {IconComponent && <IconComponent className="w-5 h-5 sm:w-6 sm:h-6 text-white" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Create Button */}
              <Button
                onClick={handleCreateUser}
                disabled={!newUserName.trim() || isSubmitting}
                className="w-full h-11 sm:h-12 rounded-xl gradient-primary text-white font-semibold hover-lift touch-target"
              >
                {isSubmitting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    开始冒险
                    <ChevronRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default UserSelect;
