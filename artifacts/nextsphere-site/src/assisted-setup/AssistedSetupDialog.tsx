import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { setBaseUrl, submitSetupLead } from '@workspace/api-client-react';
import type { SetupLeadInput } from '@workspace/api-client-react';
import { useTranslation } from '../hooks/useTranslation';
import { trackConversionEvent } from '../lib/conversionEvents';
import { assistedSetupCopy } from './copy';
import { Button } from '../components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '../components/ui/dialog';
import './assisted-setup.css';

setBaseUrl(import.meta.env.BASE_URL.replace(/\/$/, ''));

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  returnFocus: () => void;
}

interface FormValues {
  propertyName: string;
  contact: string;
  units: '' | NonNullable<SetupLeadInput['units']>;
  privacyConsent: boolean;
  website: '';
}

const initialValues: FormValues = {
  propertyName: '',
  contact: '',
  units: '',
  privacyConsent: false,
  website: '',
};

function createRequestId() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (value) => value.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function isValidContact(value: string) {
  const contact = value.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) return true;
  const digits = contact.replace(/\D/g, '');
  return /^[+\d][\d\s().-]+$/.test(contact) && digits.length >= 6 && digits.length <= 20;
}

export default function AssistedSetupDialog({ open, onOpenChange, returnFocus }: Props) {
  const { lang } = useTranslation();
  const copy = assistedSetupCopy[lang];
  const [values, setValues] = useState<FormValues>(initialValues);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const requestId = useRef(createRequestId());

  const updateField = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    requestId.current = createRequestId();
    setValues((current) => ({ ...current, [key]: value }));
    setError('');
    if (sent) setSent(false);
  };

  const sendAnother = () => {
    requestId.current = createRequestId();
    setValues(initialValues);
    setError('');
    setSent(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending || sent) return;
    const propertyName = values.propertyName.trim();
    const contact = values.contact.trim();

    if (propertyName.length < 2 || propertyName.length > 150) {
      setError(copy.invalidProperty);
      return;
    }
    if (contact.length < 6 || contact.length > 254 || !isValidContact(contact)) {
      setError(copy.invalidContact);
      return;
    }
    if (!values.privacyConsent) {
      setError(copy.privacyRequired);
      return;
    }
    if (values.website !== '') return;

    const payload: SetupLeadInput = {
      propertyName,
      contact,
      ...(values.units ? { units: values.units } : {}),
      privacyConsent: true,
      locale: lang,
      requestId: requestId.current,
      website: '',
    };

    setSending(true);
    setError('');
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12_000);
    try {
      const result = await submitSetupLead(payload, {
        credentials: 'omit',
        signal: controller.signal,
      });
      if (!result?.ok) {
        setError(copy.sendError);
        return;
      }
      setSent(true);
      setValues(initialValues);
      requestId.current = createRequestId();
      trackConversionEvent('generate_lead', { lead_type: 'form' });
    } catch {
      setError(copy.sendError);
    } finally {
      window.clearTimeout(timeout);
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        hideClose
        overlayClassName="z-[109] bg-black/80"
        onCloseAutoFocus={(event) => { event.preventDefault(); returnFocus(); }}
        data-testid="assisted-setup-dialog"
        className="assisted-setup-dialog z-[110] w-[calc(100vw-2rem)] max-w-lg max-h-[88dvh] overflow-y-auto rounded-2xl border border-[#e8dfd1] bg-[#fbf9f5] p-5 text-[#26231f] shadow-2xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <DialogTitle className="text-xl font-bold leading-tight tracking-[-.025em] text-[#26231f] sm:text-2xl">
              {sent ? copy.success : copy.title}
            </DialogTitle>
            <DialogDescription className="mt-2 text-sm leading-6 text-[#69645c]">
              {sent ? copy.successDescription : copy.description}
            </DialogDescription>
          </div>
          <DialogClose asChild>
            <button
              type="button"
              aria-label={copy.close}
              data-testid="button-close-setup"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#635c51] transition-colors hover:bg-[#eee8df] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b18c5d]"
            >
              <span aria-hidden="true" className="text-2xl leading-none">×</span>
            </button>
          </DialogClose>
        </div>

        {sent ? (
          <div className="mt-6 rounded-xl border border-[#d6e4d8] bg-[#f0f6ef] p-4" role="status" data-testid="status-setup-success">
            <p className="font-semibold leading-6 text-[#35513c]">{copy.success}</p>
            <button
              type="button"
              onClick={sendAnother}
              className="mt-4 min-h-11 w-full rounded-xl border border-[#d2c4ad] bg-transparent px-4 py-2.5 text-sm font-semibold text-[#40382d] transition-colors hover:bg-white"
              data-testid="button-setup-another"
            >
              {copy.another}
            </button>
          </div>
        ) : (
          <form className="mt-5 space-y-4" onSubmit={handleSubmit} noValidate>
            <div>
              <label htmlFor="setup-property-name" className="mb-1.5 block text-sm font-semibold text-[#39352f]">
                {copy.propertyName}
              </label>
              <input
                id="setup-property-name"
                name="propertyName"
                value={values.propertyName}
                disabled={sending}
                onChange={(event) => updateField('propertyName', event.target.value)}
                autoComplete="organization"
                minLength={2}
                maxLength={150}
                required
                data-testid="input-propertyName"
                className="setup-input"
                placeholder={copy.propertyPlaceholder}
              />
            </div>

            <div>
              <label htmlFor="setup-contact" className="mb-1.5 block text-sm font-semibold text-[#39352f]">
                {copy.contact}
              </label>
              <input
                id="setup-contact"
                name="contact"
                type="text"
                value={values.contact}
                disabled={sending}
                onChange={(event) => updateField('contact', event.target.value)}
                autoComplete="email"
                minLength={6}
                maxLength={254}
                required
                data-testid="input-contact"
                className="setup-input"
                placeholder={copy.contactPlaceholder}
              />
            </div>

            <div>
              <label htmlFor="setup-units" className="mb-1.5 block text-sm font-semibold text-[#39352f]">
                {copy.units}
              </label>
              <select
                id="setup-units"
                name="units"
                value={values.units}
                disabled={sending}
                onChange={(event) => updateField('units', event.target.value as FormValues['units'])}
                data-testid="select-units"
                className="setup-input"
              >
                <option value="">{copy.unitsPlaceholder}</option>
                <option value="1">{copy.unit1}</option>
                <option value="2-5">{copy.unit2to5}</option>
                <option value="6-20">{copy.unit6to20}</option>
                <option value="20+">{copy.unit20plus}</option>
              </select>
            </div>

            <div className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
              <label htmlFor="setup-website">Website</label>
              <input
                id="setup-website"
                name="website"
                value={values.website}
                onChange={(event) => updateField('website', event.target.value as '')}
                autoComplete="off"
                tabIndex={-1}
                data-testid="input-website"
              />
            </div>

            <div className="flex items-start gap-3 pt-1">
              <input
                id="setup-privacy"
                name="privacyConsent"
                type="checkbox"
                checked={values.privacyConsent}
                disabled={sending}
                onChange={(event) => updateField('privacyConsent', event.target.checked)}
                required
                data-testid="checkbox-privacyConsent"
                className="mt-1 h-4 w-4 shrink-0 accent-[#a98557] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b18c5d]"
              />
              <div className="text-xs leading-5 text-[#625d55]">
                <label htmlFor="setup-privacy">{copy.privacy}</label>{' '}
                <a href={`${import.meta.env.BASE_URL.replace(/\/$/, '')}/privacy-policy`} target="_blank" rel="noopener noreferrer" data-testid="link-setup-privacy" className="font-semibold text-[#705b3f] underline underline-offset-2 hover:text-[#4c3d29]">
                  {copy.privacyLink}
                </a>
              </div>
            </div>

            {error && (
              <p role="alert" aria-live="assertive" data-testid="status-setup-error" className="rounded-lg border border-[#e6c3b9] bg-[#fff3ef] px-3 py-2.5 text-sm leading-5 text-[#8a3f30]">
                {error}
              </p>
            )}

            <Button
              type="submit"
              disabled={sending}
              data-testid="button-submit-setup"
              className="min-h-12 w-full rounded-xl bg-[#deb67d] px-5 py-3 text-sm font-semibold text-[#201a13] shadow-sm transition-colors hover:bg-[#e7c38e] disabled:cursor-wait disabled:opacity-70"
            >
              {sending ? copy.sending : error ? copy.retry : copy.submit}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
