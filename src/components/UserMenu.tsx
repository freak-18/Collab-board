import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/LocalAuthContext';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LogOut, Settings } from 'lucide-react';

export default function UserMenu() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <Button variant="outline" size="sm" onClick={() => navigate('/signin')}>
        Sign In
      </Button>
    );
  }

  const handleSignOut = async () => {
    await signOut();
    navigate('/signin');
  };

  const displayName = user.displayName || user.email.split('@')[0];
  const initial = displayName.charAt(0).toUpperCase();
  const avatarColor = user.avatarColor || '#6366f1';

  const Avatar = () => (
    user.avatarImage ? (
      <img
        src={user.avatarImage}
        alt={displayName}
        className="w-full h-full rounded-full object-cover"
      />
    ) : (
      <span className="text-xs font-bold text-white leading-none">{initial}</span>
    )
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-2 px-2 py-1 rounded-full hover:bg-muted/60 transition-colors outline-none">
          {/* Avatar */}
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 overflow-hidden border-2 border-border"
            style={{ backgroundColor: user.avatarImage ? 'transparent' : avatarColor }}
          >
            <Avatar />
          </div>
          <span className="text-sm font-medium text-foreground whitespace-nowrap">
            {displayName}
          </span>
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64 z-[200]">
        <DropdownMenuLabel>
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 overflow-hidden border border-border"
              style={{ backgroundColor: user.avatarImage ? 'transparent' : avatarColor }}
            >
              <Avatar />
            </div>
            <div className="flex flex-col min-w-0">
              <p className="text-sm font-semibold truncate">{displayName}</p>
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate('/profile')}>
          <Settings className="w-4 h-4 mr-2" />
          Profile Settings
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleSignOut} className="text-destructive focus:text-destructive">
          <LogOut className="w-4 h-4 mr-2" />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
