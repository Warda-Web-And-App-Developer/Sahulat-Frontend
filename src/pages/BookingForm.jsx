import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Alert, Field, PageShell, Spinner } from '../components/UI';
import ProviderCard from '../components/ProviderCard';
import { useLang } from '../context/LangContext';
import api, { errMsg } from '../utils/api';
import { AREAS } from '../utils/constants';

export default function BookingForm() {
  const { providerId } = useParams();
  const { t } = useLang();
  const nav = useNavigate();
  const [provider, setProvider] = useState(null);
  const [error, setError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  useEffect(() => {
    api
      .get(`/providers/${providerId}`)
      .then(({ data }) => setProvider(data.provider || data))
      .catch((e) => setError(errMsg(e, 'Provider not found')));
  }, [providerId]);

  const onSubmit = async (v) => {
    setError('');
    try {
      const { data } = await api.post('/bookings', {
        providerId,
        area: v.area,
        address: v.address,
        scheduledAt: new Date(v.scheduledAt).toISOString(),
        notes: v.notes,
      });
      nav(`/bookings/${(data.booking || data)._id}`);
    } catch (e) {
      setError(errMsg(e, 'Could not create booking'));
    }
  };

  if (!provider && !error) return <Spinner full />;

  return (
    <PageShell title={t('newBooking')}>
      <div className="flex flex-col gap-6 md:flex-row">
        <div className="md:w-80">{provider && <ProviderCard provider={provider} onBook={() => {}} />}</div>

        <form onSubmit={handleSubmit(onSubmit)} className="card flex-1 space-y-4 p-6">
          {error && <Alert>{error}</Alert>}

          <Field label={t('area')} error={errors.area?.message}>
            <select
              className="input"
              defaultValue={provider?.area || ''}
              {...register('area', { required: 'Choose your area' })}
            >
              <option value="">—</option>
              {AREAS.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </Field>

          <Field label={t('address')} error={errors.address?.message}>
            <input
              className="input"
              placeholder="House / flat no., street, landmark"
              {...register('address', { required: 'Address is required', minLength: { value: 8, message: 'Be a bit more specific' } })}
            />
          </Field>

          <Field label={t('schedule')} error={errors.scheduledAt?.message}>
            <input
              type="datetime-local"
              className="input"
              {...register('scheduledAt', {
                required: 'Pick a date and time',
                validate: (val) => new Date(val) > new Date() || 'Choose a future time',
              })}
            />
          </Field>

          <Field label={t('notes')}>
            <textarea rows={3} className="input" placeholder="Describe the job…" {...register('notes')} />
          </Field>

          <button disabled={isSubmitting} className="btn-primary w-full sm:w-auto">
            {isSubmitting ? t('loading') : t('confirmBooking')}
          </button>
        </form>
      </div>
    </PageShell>
  );
}
