import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { UploadCloud } from 'lucide-react';
import { Alert, Field, PageShell } from '../components/UI';
import { useLang } from '../context/LangContext';
import api, { errMsg } from '../utils/api';
import { AREAS, CATEGORIES } from '../utils/constants';

export default function ProviderApply() {
  const { t } = useLang();
  const nav = useNavigate();
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm();

  const fileName = watch('document')?.[0]?.name;

  const onSubmit = async (v) => {
    setError('');
    // Multipart upload: the backend (Multer -> Cloudinary) reads the "document" field.
    const fd = new FormData();
    fd.append('category', v.category);
   fd.append('hourlyRate', v.rate);
    fd.append('area', v.area);
    fd.append('document', v.document[0]);
    try {
      await api.post('/providers/apply', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setDone(true);
      setTimeout(() => nav('/dashboard'), 1800);
    } catch (e) {
      setError(errMsg(e, 'Could not submit application'));
    }
  };

  return (
    <PageShell title={t('applyTitle')}>
      <form onSubmit={handleSubmit(onSubmit)} className="card mx-auto max-w-xl space-y-4 p-6">
        {error && <Alert>{error}</Alert>}
        {done && <Alert kind="success">{t('pendingReview')}</Alert>}

        <Field label={t('category')} error={errors.category?.message}>
          <select className="input" {...register('category', { required: 'Choose a category' })}>
            <option value="">—</option>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>

        <Field label={t('area')} error={errors.area?.message}>
          <select className="input" {...register('area', { required: 'Choose your area' })}>
            <option value="">—</option>
            {AREAS.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </Field>

        <Field label={`${t('rate')} (PKR)`} error={errors.rate?.message}>
          <input
            type="number"
            min="100"
            className="input"
            {...register('rate', { required: 'Enter your rate', min: { value: 100, message: 'Minimum PKR 100' } })}
          />
        </Field>

        <Field label={t('verifyDoc')} error={errors.document?.message}>
          <label className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-line px-4 py-8 text-center hover:border-emerald">
            <UploadCloud className="h-7 w-7 text-emerald" />
            <span className="text-sm text-ink-soft">{fileName || 'JPG, PNG or PDF · max 5 MB'}</span>
            <input
              type="file"
              accept="image/*,application/pdf"
              className="sr-only"
              {...register('document', {
                validate: {
                  required: (f) => f?.length > 0 || 'Please attach a document',
                  size: (f) => !f?.[0] || f[0].size <= 5 * 1024 * 1024 || 'File must be under 5 MB',
                },
              })}
            />
          </label>
        </Field>

        <button disabled={isSubmitting || done} className="btn-primary w-full">
          {isSubmitting ? t('loading') : t('submitApplication')}
        </button>
      </form>
    </PageShell>
  );
}
