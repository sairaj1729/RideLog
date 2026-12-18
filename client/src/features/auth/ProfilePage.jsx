import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, UserCheck } from 'lucide-react';
import { useAuth } from './AuthContext.jsx';
import { AppShell } from '../../components/ui/AppShell.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Input } from '../../components/ui/FormControls.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { useToast } from '../../components/ui/Toast.jsx';
import { formatDate } from '../../lib/formatters.js';
import { getApiErrorMessage } from '../../lib/api.js';

export function ProfilePage() {
  const { user, updateProfile, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({ name: name.trim() });
      showToast('Profile updated successfully.');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <AppShell>
      <div className="max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-semibold text-[var(--color-text)]">
            Account Profile
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            Manage your RideLog account details and session.
          </p>
        </div>

        <Card className="p-6 space-y-6">
          <div className="flex items-center gap-4 pb-5 border-b border-[var(--color-border)]">
            <div className="w-12 h-12 rounded-2xl bg-[var(--color-primary)] text-white flex items-center justify-center">
              <UserCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[var(--color-text)]">{user?.name}</h2>
              <p className="text-sm text-[var(--color-text-muted)]">{user?.email}</p>
              <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                Member since {formatDate(user?.createdAt)}
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <Input
              label="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              error={error}
            />
            <Input
              label="Email address"
              value={user?.email || ''}
              disabled
              helperText="Email address cannot be changed."
            />
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Button type="submit" loading={saving}>
                Save changes
              </Button>
              <Button type="button" variant="secondary" onClick={handleLogout}>
                <LogOut className="w-4 h-4" />
                Log out
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </AppShell>
  );
}
