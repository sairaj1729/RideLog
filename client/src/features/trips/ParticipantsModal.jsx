import { useState } from 'react';
import { Trash2, UserPlus } from 'lucide-react';
import { Modal } from '../../components/ui/Modal.jsx';
import { Input } from '../../components/ui/FormControls.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { useToast } from '../../components/ui/Toast.jsx';
import { tripApi } from './tripApi.js';
import { getApiErrorMessage } from '../../lib/api.js';

export function ParticipantsModal({ open, onClose, trip, isOwner, onUpdated }) {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [removingId, setRemovingId] = useState(null);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Participant name is required.');
      return;
    }
    setSubmitting(true);
    try {
      const updated = await tripApi.addParticipant(trip.id, {
        name: name.trim(),
        email: email.trim() ? email.trim().toLowerCase() : null
      });
      setName('');
      setEmail('');
      showToast('Participant added.');
      onUpdated(updated);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemove = async (participantId) => {
    setError('');
    setRemovingId(participantId);
    try {
      const updated = await tripApi.removeParticipant(trip.id, participantId);
      showToast('Participant removed.');
      onUpdated(updated);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Trip participants">
      <div className="space-y-5">
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-[var(--color-danger)]/30 bg-[var(--color-danger-soft)] px-4 py-3 text-sm text-[#991B1B]"
          >
            {error}
          </div>
        )}

        <ul className="divide-y divide-[var(--color-border)] border border-[var(--color-border)] rounded-xl overflow-hidden">
          {trip?.participants?.map((p) => (
            <li
              key={p.id}
              className="flex items-center justify-between gap-3 px-4 py-3 bg-[var(--color-surface)]"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-[var(--color-text)] truncate">
                    {p.name}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                      p.role === 'owner'
                        ? 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]'
                        : p.role === 'member'
                        ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                        : 'bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]'
                    }`}
                  >
                    {p.role === 'guest' ? 'Guest' : p.role === 'owner' ? 'Owner' : 'Member'}
                  </span>
                </div>
                {p.email && (
                  <p className="text-xs text-[var(--color-text-muted)] truncate">{p.email}</p>
                )}
              </div>

              {isOwner && p.role !== 'owner' && (
                <button
                  type="button"
                  disabled={removingId === p.id}
                  onClick={() => handleRemove(p.id)}
                  aria-label={`Remove ${p.name}`}
                  className="p-1.5 rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-danger-soft)] hover:text-[var(--color-danger)] disabled:opacity-40 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </li>
          ))}
        </ul>

        {isOwner && (
          <form
            onSubmit={handleAdd}
            className="pt-4 border-t border-[var(--color-border)] space-y-3"
          >
            <h3 className="text-sm font-semibold text-[var(--color-text)]">
              Add a new participant
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Name"
                placeholder="Traveler name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Input
                label="Email (optional)"
                type="email"
                placeholder="Leave blank for guest"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <Button type="submit" size="sm" loading={submitting}>
              <UserPlus className="w-4 h-4" />
              Add participant
            </Button>
          </form>
        )}
      </div>
    </Modal>
  );
}
