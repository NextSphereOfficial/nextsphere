import { useAssistedSetup } from './AssistedSetupContext';
import { assistedSetupCopy } from './copy';
import { useTranslation } from '../hooks/useTranslation';

export default function PilotProgram() {
  const { lang } = useTranslation();
  const { openSetup } = useAssistedSetup();
  const copy = assistedSetupCopy[lang];

  return (
    <section className="bg-[#f5f1e9] px-5 py-12 sm:px-8 sm:py-16" aria-labelledby="pilot-program-title">
      <div className="mx-auto grid max-w-5xl gap-7 rounded-[28px] border border-[#e5dac8] bg-[#fbf9f5] p-6 shadow-[0_16px_50px_rgba(69,54,33,0.08)] sm:p-9 md:grid-cols-[1fr_auto] md:items-center">
        <div>
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[.18em] text-[#967750]">{copy.pilotEyebrow}</p>
          <h2 id="pilot-program-title" className="max-w-2xl text-[27px] font-bold leading-tight tracking-[-.035em] text-[#29251f] sm:text-[34px]">
            {copy.pilotTitle}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#686158] sm:text-[15px] sm:leading-7">
            {copy.pilotBody}
          </p>
        </div>
        <button
          type="button"
          onClick={(event) => openSetup('demo_end', event.currentTarget)}
          data-testid="button-pilot-setup"
          className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#deb67d] px-5 py-3 text-sm font-semibold text-[#201a13] shadow-sm transition-colors hover:bg-[#e7c38e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f6d45] focus-visible:ring-offset-2 md:w-auto md:min-w-[210px]"
        >
          {copy.buttonPilot}
        </button>
      </div>
    </section>
  );
}
