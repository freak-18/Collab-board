import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/LocalAuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import {
  ArrowLeft, User, Lock, Trash2, Save,
  CheckCircle2, AlertTriangle, Palette, Mail, Camera, X
} from 'lucide-react';
import { motion } from 'framer-motion';
import CubeLogo from '@/components/CubeLogo';

const AVATAR_COLORS = [
  { label: 'Cyan', from: 'from-cyan-500', to: 'to-blue-500', value: 'cyan' },
  { label: 'Violet', from: 'from-violet-500', to: 'to-purple-600', value: 'violet' },
  { label: 'Rose', from: 'from-rose-500', to: 'to-pink-600', value: 'rose' },
  { label: 'Emerald', from: 'from-emerald-500', to: 'to-teal-600', value: 'emerald' },
  { label: 'Amber', from: 'from-amber-500', to: 'to-orange-500', value: 'amber' },
  { label: 'Indigo', from: 'from-indigo-500', to: 'to-blue-700', value: 'indigo' },
];

export default function Profile() {
  const { user, updateProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [displayName, setDisplayName] = useState((user as any)?.displayName || '');
  const [avatarColor, setAvatarColor] = useState((user as any)?.avatarColor || 'cyan');
  const [avatarImage, setAvatarImage] = useState<string | null>((user as any)?.avatarImage || null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const selectedColor = AVATAR_COLORS.find(c => c.value === avatarColor) || AVATAR_COLORS[0];
  const initials = (displayName || user?.email || '').slice(0, 2).toUpperCase();

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: 'Image too large', description: 'Max size is 5MB.', variant: 'destructive' });
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX = 256;
        const scale = Math.min(MAX / img.width, MAX / img.height, 1);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
        setAvatarImage(canvas.toDataURL('image/jpeg', 0.7));
      };
      img.src = ev.target?.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      await updateProfile({ displayName, avatarColor, avatarImage: avatarImage ?? undefined });
      toast({ title: 'Profile updated', description: 'Your changes have been saved.' });
    } catch (e: any) {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      toast({ title: 'Passwords do not match', variant: 'destructive' });
      return;
    }
    if (newPassword.length < 6) {
      toast({ title: 'Password too short', description: 'Minimum 6 characters.', variant: 'destructive' });
      return;
    }
    setSavingPassword(true);
    try {
      await updateProfile({ currentPassword, newPassword });
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
      toast({ title: 'Password changed', description: 'Your password has been updated.' });
    } catch (e: any) {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirm !== user?.email) {
      toast({ title: 'Email does not match', variant: 'destructive' });
      return;
    }
    try {
      await updateProfile({ deleteAccount: true });
      await signOut();
      navigate('/signin');
    } catch (e: any) {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="flex items-center gap-3 px-6 py-3 border-b border-border bg-card/95 backdrop-blur-sm sticky top-0 z-10"
      >
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => navigate('/')}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div style={{ overflow: 'visible' }}><CubeLogo size={24} /></div>
        <div>
          <h1 className="text-sm font-bold text-foreground leading-tight">Collab Board</h1>
          <p className="text-[10px] text-muted-foreground">Manage your account</p>
        </div>
      </motion.header>

      <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">

        {/* Avatar preview */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="flex items-center gap-5 p-5 rounded-2xl border border-border bg-card">
          <div className="relative shrink-0 group">
            <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${selectedColor.from} ${selectedColor.to} flex items-center justify-center text-white text-xl font-bold shadow-lg overflow-hidden`}>
              {avatarImage
                ? <img src={avatarImage} alt="avatar" className="w-full h-full object-cover" />
                : initials}
            </div>
            {/* Upload overlay */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Camera className="w-5 h-5 text-white" />
            </button>
            {/* Remove image */}
            {avatarImage && (
              <button
                onClick={() => setAvatarImage(null)}
                className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 flex items-center justify-center shadow"
              >
                <X className="w-3 h-3 text-white" />
              </button>
            )}
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">{displayName || user?.email}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{user?.email}</p>
            <p className="text-[10px] text-muted-foreground/60 mt-1">Click avatar to change photo</p>
          </div>
        </motion.div>

        {/* Profile Info */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="rounded-2xl border border-border bg-card overflow-hidden">
          <div className="flex items-center gap-2.5 px-5 py-4 border-b border-border bg-muted/30">
            <User className="w-4 h-4 text-primary" />
            <h2 className="text-sm font-semibold text-foreground">Profile Information</h2>
          </div>
          <div className="p-5 space-y-5">
            {/* Email (read-only) */}
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
                <Mail className="w-3 h-3" /> Email address
              </Label>
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 border border-border">
                <span className="text-sm text-muted-foreground">{user?.email}</span>
                <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary">Verified</span>
              </div>
            </div>

            {/* Display name */}
            <div className="space-y-1.5">
              <Label htmlFor="displayName" className="text-xs text-muted-foreground">Display name</Label>
              <Input
                id="displayName"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Enter your name"
                className="h-9 text-sm"
              />
            </div>

            {/* Avatar */}
            <div className="space-y-3">
              <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
                <Palette className="w-3 h-3" /> Avatar
              </Label>
              {/* Image upload row */}
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${selectedColor.from} ${selectedColor.to} flex items-center justify-center text-white text-sm font-bold shrink-0 overflow-hidden`}>
                  {avatarImage
                    ? <img src={avatarImage} alt="avatar" className="w-full h-full object-cover" />
                    : initials}
                </div>
                <Button type="button" variant="outline" size="sm" className="h-8 text-xs gap-1.5"
                  onClick={() => fileInputRef.current?.click()}>
                  <Camera className="w-3.5 h-3.5" /> Upload photo
                </Button>
                {avatarImage && (
                  <Button type="button" variant="ghost" size="sm" className="h-8 text-xs gap-1.5 text-red-400 hover:text-red-400 hover:bg-red-500/10"
                    onClick={() => setAvatarImage(null)}>
                    <X className="w-3.5 h-3.5" /> Remove
                  </Button>
                )}
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </div>
              {/* Color swatches — used as fallback when no image */}
              {!avatarImage && (
                <div className="flex gap-2 flex-wrap">
                  {AVATAR_COLORS.map((c) => (
                    <button
                      key={c.value}
                      onClick={() => setAvatarColor(c.value)}
                      title={c.label}
                      className={`w-8 h-8 rounded-full bg-gradient-to-br ${c.from} ${c.to} transition-all ${avatarColor === c.value ? 'ring-2 ring-offset-2 ring-offset-card ring-primary scale-110' : 'hover:scale-105 opacity-70 hover:opacity-100'}`}
                    />
                  ))}
                </div>
              )}
              {avatarImage && (
                <p className="text-[10px] text-muted-foreground/60">Remove photo to use a color avatar instead.</p>
              )}
            </div>

            <Button onClick={handleSaveProfile} disabled={savingProfile} className="h-9 text-sm gap-2">
              {savingProfile ? (
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              Save changes
            </Button>
          </div>
        </motion.div>

        {/* Change Password */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="rounded-2xl border border-border bg-card overflow-hidden">
          <div className="flex items-center gap-2.5 px-5 py-4 border-b border-border bg-muted/30">
            <Lock className="w-4 h-4 text-primary" />
            <h2 className="text-sm font-semibold text-foreground">Change Password</h2>
          </div>
          <div className="p-5 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="currentPw" className="text-xs text-muted-foreground">Current password</Label>
              <Input id="currentPw" type="password" value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password" className="h-9 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="newPw" className="text-xs text-muted-foreground">New password</Label>
                <Input id="newPw" type="password" value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min. 6 characters" className="h-9 text-sm" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="confirmPw" className="text-xs text-muted-foreground">Confirm password</Label>
                <Input id="confirmPw" type="password" value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password" className="h-9 text-sm" />
              </div>
            </div>
            {newPassword && confirmPassword && (
              <div className={`flex items-center gap-1.5 text-xs ${newPassword === confirmPassword ? 'text-emerald-400' : 'text-red-400'}`}>
                {newPassword === confirmPassword
                  ? <><CheckCircle2 className="w-3.5 h-3.5" /> Passwords match</>
                  : <><AlertTriangle className="w-3.5 h-3.5" /> Passwords do not match</>}
              </div>
            )}
            <Button onClick={handleChangePassword} disabled={savingPassword || !currentPassword || !newPassword}
              variant="outline" className="h-9 text-sm gap-2">
              {savingPassword ? (
                <span className="w-3.5 h-3.5 border-2 border-foreground/30 border-t-foreground rounded-full animate-spin" />
              ) : (
                <Lock className="w-3.5 h-3.5" />
              )}
              Update password
            </Button>
          </div>
        </motion.div>

        {/* Danger Zone */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="rounded-2xl border border-red-500/30 bg-card overflow-hidden">
          <div className="flex items-center gap-2.5 px-5 py-4 border-b border-red-500/20 bg-red-500/5">
            <AlertTriangle className="w-4 h-4 text-red-400" />
            <h2 className="text-sm font-semibold text-red-400">Danger Zone</h2>
          </div>
          <div className="p-5 space-y-4">
            <p className="text-xs text-muted-foreground leading-relaxed">
              Permanently delete your account and all associated data. This action cannot be undone.
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="deleteConfirm" className="text-xs text-muted-foreground">
                Type <span className="font-mono text-foreground">{user?.email}</span> to confirm
              </Label>
              <Input id="deleteConfirm" value={deleteConfirm}
                onChange={(e) => setDeleteConfirm(e.target.value)}
                placeholder="Enter your email to confirm"
                className="h-9 text-sm border-red-500/30 focus-visible:ring-red-500/30" />
            </div>
            <Button
              variant="destructive"
              onClick={handleDeleteAccount}
              disabled={deleteConfirm !== user?.email}
              className="h-9 text-sm gap-2"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete account
            </Button>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
