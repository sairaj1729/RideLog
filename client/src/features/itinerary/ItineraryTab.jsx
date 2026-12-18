import { useState } from 'react';
import { ArrowDown, ArrowUp, Clock, MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import { Card } from '../../components/ui/Card.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { EmptyState } from '../../components/ui/States.jsx';
import { ConfirmDialog, Modal } from '../../components/ui/Modal.jsx';
import { Input, Textarea } from '../../components/ui/FormControls.jsx';
import { useToast } from '../../components/ui/Toast.jsx';
import { stopApi } from './stopApi.js';
import { formatDateTime } from '../../lib/formatters.js';
import { getApiErrorMessage } from '../../lib/api.js';

export function ItineraryTab({ tripId, stops, isOwner, onRefresh }) {
  const { showToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStop, setEditingStop] = useState(null);
  const [deletingStop, setDeletingStop] = useState(null);
  const [reordering, setReordering] = useState(false);

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [arrivalAt, setArrivalAt] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const openAdd = () => {
    setEditingStop(null);
    setName('');
    setAddress('');
    setArrivalAt('');
    setNotes('');
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (stop) => {
    setEditingStop(stop);
    setName(stop.name || '');
    setAddress(stop.address || '');
    setArrivalAt(stop.arrivalAt ? new Date(stop.arrivalAt).toISOString().slice(0, 16) : '');
    setNotes(stop.notes || '');
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setFormError('Stop name must be at least 2 characters.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      const payload = {
        name: name.trim(),
        address: address.trim() || null,
        notes: notes.trim() || null,
        arrivalAt: arrivalAt ? new Date(arrivalAt).toISOString() : null
      };
      if (editingStop) {
        await stopApi.updateStop(tripId, editingStop.id, payload);
        showToast('Stop updated.');
      } else {
        await stopApi.createStop(tripId, payload);
        showToast('Stop added to itinerary.');
      }
      setModalOpen(false);
      onRefresh();
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingStop) return;
    setSaving(true);
    try {
      await stopApi.deleteStop(tripId, deletingStop.id);
      showToast('Stop removed.');
      setDeletingStop(null);
      onRefresh();
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const moveStop = async (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= stops.length) return;
    const nextOrder = stops.map((s) => s.id);
    [nextOrder[index], nextOrder[target]] = [nextOrder[target], nextOrder[index]];
    setReordering(true);
    try {
      await stopApi.reorderStops(tripId, nextOrder);
      onRefresh();
    } catch (err) {
      showToast(getApiErrorMessage(err), 'error');
    } finally {
      setReordering(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[var(--color-text)]">Itinerary &amp; Stops</h2>
          <p className="text-xs text-[var(--color-text-muted)]">
            Ordered route checkpoints and planned stops for this trip.
          </p>
        </div>
        {isOwner && (
          <Button size="sm" onClick={openAdd}>
            <Plus className="w-4 h-4" />
            Add stop
          </Button>
        )}
      </div>

      {stops.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No stops added yet"
          description={
            isOwner
              ? 'Add waypoints, fuel stops, or overnight stays to build your route timeline.'
              : 'The trip owner has not added any itinerary stops yet.'
          }
          action={
            isOwner ? (
              <Button size="sm" onClick={openAdd}>
                <Plus className="w-4 h-4" />
                Add first stop
              </Button>
            ) : null
          }
        />
      ) : (
        <Card className="p-5 sm:p-6">
          <ol className="relative border-l-2 border-[var(--color-border)] ml-3 space-y-6">
            {stops.map((stop, idx) => (
              <li key={stop.id} className="ml-6 relative">
                <span className="absolute -left-[33px] top-0.5 flex items-center justify-center w-6 h-6 rounded-full bg-[var(--color-primary)] text-white text-xs font-semibold">
                  {idx + 1}
                </span>
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-[var(--color-text)]">
                      {stop.name}
                    </h3>
                    {stop.address && (
                      <p className="text-xs text-[var(--color-text-muted)] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        {stop.address}
                      </p>
                    )}
                    {stop.arrivalAt && (
                      <p className="text-xs text-[var(--color-text-muted)] flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        {formatDateTime(stop.arrivalAt)}
                      </p>
                    )}
                    {stop.notes && (
                      <p className="text-xs text-[var(--color-text-muted)] bg-[var(--color-surface-muted)] rounded-lg px-3 py-2 mt-2">
                        {stop.notes}
                      </p>
                    )}
                  </div>

                  {isOwner && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0 || reordering}
                        onClick={() => moveStop(idx, -1)}
                        aria-label="Move stop up"
                        className="p-1.5 rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === stops.length - 1 || reordering}
                        onClick={() => moveStop(idx, 1)}
                        aria-label="Move stop down"
                        className="p-1.5 rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(stop)}
                        aria-label="Edit stop"
                        className="p-1.5 rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)] cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingStop(stop)}
                        aria-label="Delete stop"
                        className="p-1.5 rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-danger-soft)] hover:text-[var(--color-danger)] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </Card>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingStop ? 'Edit stop' : 'Add itinerary stop'}
      >
        {formError && (
          <div className="mb-4 rounded-xl border border-[var(--color-danger)]/30 bg-[var(--color-danger-soft)] px-4 py-3 text-sm text-[#991B1B]">
            {formError}
          </div>
        )}
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Stop name"
            placeholder="e.g. Lonavala Viewpoint"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            label="Address or landmark (optional)"
            placeholder="NH-48, Maharashtra"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
          <Input
            label="Arrival date & time (optional)"
            type="datetime-local"
            value={arrivalAt}
            onChange={(e) => setArrivalAt(e.target.value)}
          />
          <Textarea
            label="Notes (optional)"
            rows={2}
            placeholder="Breakfast stop or check-in instructions"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingStop ? 'Update stop' : 'Add stop'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deletingStop)}
        onClose={() => setDeletingStop(null)}
        onConfirm={handleDelete}
        loading={saving}
        title="Delete stop"
        description={`Remove "${deletingStop?.name}" from the trip itinerary?`}
        confirmLabel="Delete stop"
      />
    </div>
  );
}
