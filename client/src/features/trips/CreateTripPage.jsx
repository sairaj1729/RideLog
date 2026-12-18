import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { AppShell } from '../../components/ui/AppShell.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Input, Select, Textarea } from '../../components/ui/FormControls.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { useToast } from '../../components/ui/Toast.jsx';
import { useAuth } from '../auth/AuthContext.jsx';
import { tripApi } from './tripApi.js';
import { getApiErrorMessage, getApiFieldErrors } from '../../lib/api.js';

export function CreateTripPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [destination, setDestination] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [status, setStatus] = useState('planned');
  const [participants, setParticipants] = useState([{ name: '', email: '' }]);
  const [firstStopName, setFirstStopName] = useState('');
  const [firstStopAddress, setFirstStopAddress] = useState('');

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const addParticipantRow = () => {
    setParticipants((prev) => [...prev, { name: '', email: '' }]);
  };

  const removeParticipantRow = (index) => {
    setParticipants((prev) => prev.filter((_, idx) => idx !== index));
  };

  const updateParticipantRow = (index, field, value) => {
    setParticipants((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: value } : row))
    );
  };

  const validate = () => {
    const next = {};
    if (title.trim().length < 3 || title.trim().length > 80) {
      next.title = 'Title must be between 3 and 80 characters.';
    }
    if (destination.trim().length < 2 || destination.trim().length > 100) {
      next.destination = 'Destination must be between 2 and 100 characters.';
    }
    if (!startDate) next.startDate = 'Start date is required.';
    if (!endDate) next.endDate = 'End date is required.';
    if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
      next.endDate = 'End date cannot precede start date.';
    }

    const seenEmails = new Set([user?.email?.toLowerCase()]);
    participants.forEach((p, idx) => {
      const hasAny = p.name.trim() || p.email.trim();
      if (!hasAny) return;
      if (!p.name.trim()) {
        next[`participant_${idx}_name`] = 'Participant name is required.';
      }
      if (p.email.trim()) {
        const lower = p.email.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lower)) {
          next[`participant_${idx}_email`] = 'Invalid email format.';
        } else if (seenEmails.has(lower)) {
          next[`participant_${idx}_email`] = 'Duplicate participant email.';
        } else {
          seenEmails.add(lower);
        }
      }
    });

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    const cleanParticipants = participants
      .filter((p) => p.name.trim())
      .map((p) => ({
        name: p.name.trim(),
        email: p.email.trim() ? p.email.trim().toLowerCase() : null
      }));

    const payload = {
      title: title.trim(),
      destination: destination.trim(),
      description: description.trim(),
      startDate,
      endDate,
      status,
      participants: cleanParticipants,
      firstStop: firstStopName.trim()
        ? {
            name: firstStopName.trim(),
            address: firstStopAddress.trim() || null
          }
        : null
    };

    setSubmitting(true);
    try {
      const trip = await tripApi.createTrip(payload);
      showToast('Trip created successfully.');
      navigate(`/trips/${trip.id}`);
    } catch (err) {
      const fieldErrs = getApiFieldErrors(err);
      if (Object.keys(fieldErrs).length > 0) setErrors(fieldErrs);
      setServerError(getApiErrorMessage(err, 'Failed to create trip.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell>
      <div className="max-w-3xl space-y-6">
        <div>
          <Link
            to="/trips"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-text-muted)] hover:text-[var(--color-text)] mb-3"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to My Trips
          </Link>
          <h1 className="text-2xl sm:text-[30px] font-semibold text-[var(--color-text)]">
            Plan a new trip
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            Set up your destination, dates, travel companions, and optional first stop.
          </p>
        </div>

        <Card className="p-6 sm:p-8">
          {serverError && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-[var(--color-danger)]/30 bg-[var(--color-danger-soft)] px-4 py-3 text-sm text-[#991B1B]"
            >
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-8">
            {/* Basics */}
            <section className="space-y-4">
              <h2 className="text-base font-semibold text-[var(--color-text)] border-b border-[var(--color-border)] pb-2">
                1. Trip basics
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Trip title"
                  placeholder="Konkan Road Trip"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  error={errors.title}
                />
                <Input
                  label="Destination"
                  placeholder="Ratnagiri, Maharashtra"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  error={errors.destination}
                />
              </div>
              <Textarea
                label="Description (optional)"
                placeholder="Weekend coastal drive with friends"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                error={errors.description}
              />
            </section>

            {/* Dates & Status */}
            <section className="space-y-4">
              <h2 className="text-base font-semibold text-[var(--color-text)] border-b border-[var(--color-border)] pb-2">
                2. Dates &amp; status
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input
                  label="Start date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  error={errors.startDate}
                />
                <Input
                  label="End date"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  error={errors.endDate}
                />
                <Select
                  label="Status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="planned">Planned</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="completed">Completed</option>
                </Select>
              </div>
            </section>

            {/* Participants */}
            <section className="space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2">
                <div>
                  <h2 className="text-base font-semibold text-[var(--color-text)]">
                    3. Participants
                  </h2>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    You ({user?.name}) are automatically added as the trip owner.
                  </p>
                </div>
                <Button type="button" variant="secondary" size="sm" onClick={addParticipantRow}>
                  <Plus className="w-3.5 h-3.5" />
                  Add traveler
                </Button>
              </div>

              <div className="space-y-3">
                {participants.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
                    <div className="sm:col-span-5">
                      <Input
                        label={idx === 0 ? 'Name' : undefined}
                        placeholder="Traveler name (e.g. Rahul)"
                        value={row.name}
                        onChange={(e) => updateParticipantRow(idx, 'name', e.target.value)}
                        error={errors[`participant_${idx}_name`]}
                      />
                    </div>
                    <div className="sm:col-span-6">
                      <Input
                        label={idx === 0 ? 'Email (optional)' : undefined}
                        type="email"
                        placeholder="rahul@example.com (leave blank for guest)"
                        value={row.email}
                        onChange={(e) => updateParticipantRow(idx, 'email', e.target.value)}
                        error={errors[`participant_${idx}_email`]}
                      />
                    </div>
                    <div className={`sm:col-span-1 flex ${idx === 0 ? 'sm:pt-7' : 'sm:pt-1'}`}>
                      <button
                        type="button"
                        onClick={() => removeParticipantRow(idx)}
                        aria-label="Remove participant row"
                        className="p-2.5 rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-danger)] hover:bg-[var(--color-danger-soft)]/50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Optional First Stop */}
            <section className="space-y-4">
              <h2 className="text-base font-semibold text-[var(--color-text)] border-b border-[var(--color-border)] pb-2">
                4. First itinerary stop (optional)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Stop name"
                  placeholder="e.g. Pune Expressway Food Court"
                  value={firstStopName}
                  onChange={(e) => setFirstStopName(e.target.value)}
                />
                <Input
                  label="Address / landmark"
                  placeholder="Optional address or highway marker"
                  value={firstStopAddress}
                  onChange={(e) => setFirstStopAddress(e.target.value)}
                />
              </div>
            </section>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--color-border)]">
              <Link to="/trips">
                <Button type="button" variant="secondary" disabled={submitting}>
                  Cancel
                </Button>
              </Link>
              <Button type="submit" loading={submitting}>
                Create trip
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </AppShell>
  );
}
