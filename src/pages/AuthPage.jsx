import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import SahulatLogo from '../components/SahulatLogo';
import { Alert, Field } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { errMsg } from '../utils/api';

const ROLES = [
  { value: 'Customer', key: 'customer' },
  { value: 'Provider', key: 'provider' },
  { value: 'Admin', key: 'adminRole' },
];

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const { login, register: signUp } = useAuth();
  const { t } = useLang();
  const nav = useNavigate();
  const loc = useLocation();
  const [error, setError] = useState('');
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { role: 'Customer' } });

  const role = watch('role');

  const onSubmit = async (values) => {
    setError('');
    try {
      const user = isRegister
        ? await signUp({
            name: values.name,
            email: values.email,
            phone: values.phone,
            password: values.password,
            role: values.role,
            ...(values.role === 'Admin' ? { adminInviteCode: values.adminInviteCode } : {}),
          })
        : await login(values.email, values.password);

      // New providers go straight to onboarding.
      if (isRegister && user.role === 'Provider') return nav('/provider/apply');
      const dest = loc.state?.from || (user.role === 'Admin' ? '/admin' : user.role === 'Provider' ? '/dashboard' : '/');
      nav(dest, { replace: true });
    } catch (e) {
      setError(errMsg(e, 'Could not sign you in'));
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-65px)] flex-col md:flex-row">
      {/* Brand panel */}
      <div className="flex flex-1 flex-col justify-between bg-emerald-dark p-8 text-white md:p-12">
        <SahulatLogo light size={44} />
        <div className="my-10 max-w-md">
          <p className="font-urdu text-3xl leading-[2] text-gold-soft" dir="rtl">
            سہولت — آپ کے گھر کی آسانی
          </p>
          <h2 className="mt-4 text-3xl font-extrabold leading-tight">{t('heroTitle')}</h2>
          <p className="mt-3 text-emerald-50/80">{t('heroSub')}</p>
        </div>
        <p className="text-xs text-emerald-50/60">FemHack 2026 · MWAD-F</p>
      </div>

      {/* Form */}
      <div className="flex flex-1 items-center justify-center px-4 py-10">
        <form onSubmit={handleSubmit(onSubmit)} className="card w-full max-w-md space-y-4 p-7">
          <h1 className="text-2xl font-extrabold">{isRegister ? t('register') : t('login')}</h1>
          {error && <Alert>{error}</Alert>}

          {isRegister && (
            <>
              <div>
                <span className="label">{t('role')}</span>
                <div className="flex gap-2">
                  {ROLES.map((r) => (
                    <label
                      key={r.value}
                      className={`flex-1 cursor-pointer rounded-xl border px-3 py-2 text-center text-sm font-semibold transition ${
                        role === r.value
                          ? 'border-emerald bg-emerald-50 text-emerald-dark'
                          : 'border-line bg-white text-ink-soft'
                      }`}
                    >
                      <input type="radio" value={r.value} className="sr-only" {...register('role')} />
                      {t(r.key)}
                    </label>
                  ))}
                </div>
              </div>

              <Field label={t('name')} error={errors.name?.message}>
                <input className="input" {...register('name', { required: 'Required' })} />
              </Field>
              <Field label={t('phone')} error={errors.phone?.message}>
                <input
                  className="input"
                  placeholder="03XX-XXXXXXX"
                  {...register('phone', {
                    required: 'Required',
                    pattern: { value: /^(\+92|0)?3\d{2}-?\d{7}$/, message: 'Enter a valid Pakistani mobile number' },
                  })}
                />
              </Field>
            </>
          )}

          <Field label={t('email')} error={errors.email?.message}>
            <input
              type="email"
              className="input"
              {...register('email', { required: 'Required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' } })}
            />
          </Field>
          <Field label={t('password')} error={errors.password?.message}>
            <input
              type="password"
              className="input"
              {...register('password', { required: 'Required', minLength: { value: 6, message: 'At least 6 characters' } })}
            />
          </Field>

          {isRegister && role === 'Admin' && (
            <Field label={t('inviteCode')} error={errors.adminInviteCode?.message}>
              <input className="input" {...register('adminInviteCode', { required: 'Invite code is required for admins' })} />
            </Field>
          )}

          <button disabled={isSubmitting} className="btn-primary w-full">
            {isSubmitting ? t('loading') : isRegister ? t('register') : t('login')}
          </button>

          <p className="text-center text-sm text-ink-soft">
            {isRegister ? (
              <Link to="/login" className="font-semibold text-emerald-dark">
                {t('login')}
              </Link>
            ) : (
              <Link to="/register" className="font-semibold text-emerald-dark">
                {t('register')}
              </Link>
            )}
          </p>
        </form>
      </div>
    </div>
  );
}
