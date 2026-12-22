import {useState, type FormEvent} from "react";
import {ArrowRight, ChevronDown} from "lucide-react";
import {z} from "zod";

import {TurnstileWidget} from "#/components/festive/turnstile-widget.tsx";
import {Input} from "#/components/ui/input.tsx";
import {claimFestiveGift} from "#/lib/api/endpoints.ts";
import {markGiftClaimed} from "#/lib/festive/gift-state.ts";

const SOCIAL_PLATFORMS = ["Instagram", "TikTok", "X (Twitter)", "LinkedIn", "Facebook"] as const;
const emailSchema = z.email();

type FestiveClaimFormProps = {
  readonly onSuccess: () => void;
};

type FestiveFieldProps = {
  readonly id: string;
  readonly label: string;
  readonly type: "email" | "text";
  readonly value: string;
  readonly placeholder: string;
  readonly required?: boolean;
  readonly onChange: (value: string) => void;
};

function FestiveField({id, label, type, value, placeholder, required, onChange}: FestiveFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-foreground">
        {label}
      </label>
      <Input
        id={id}
        type={type}
        required={required}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="mt-1.5 h-11 rounded-xl border-foreground/15 bg-foam text-foreground"
      />
    </div>
  );
}

function SocialPlatformSelect({value, onChange}: {readonly value: string; readonly onChange: (value: string) => void}) {
  return (
    <div>
      <label htmlFor="festive-platform" className="block text-sm font-medium text-foreground">
        Social media platform
      </label>
      <div className="relative mt-1.5">
        <select
          id="festive-platform"
          required
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-11 w-full appearance-none rounded-xl border border-foreground/15 bg-foam px-3 pr-10 text-sm text-foreground outline-none focus:border-primary focus:ring-4 focus:ring-primary/15"
        >
          <option value="">Select platform</option>
          {SOCIAL_PLATFORMS.map((platform) => (
            <option key={platform} value={platform}>
              {platform}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-foreground/50" aria-hidden />
      </div>
    </div>
  );
}

function FestiveSubmitButton({submitting}: {readonly submitting: boolean}) {
  return (
    <button
      type="submit"
      disabled={submitting}
      className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-white transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {submitting ? "Entering draw…" : "Claim festive gift"}
      {submitting ? null : <ArrowRight className="size-4" aria-hidden />}
    </button>
  );
}

function validateClaim(email: string, socialPlatform: string, socialHandle: string): string | null {
  if (!emailSchema.safeParse(email.trim()).success) {
    return "Please enter a valid email address.";
  }
  if (!socialPlatform) {
    return "Please select the social media platform where you shared your win.";
  }
  if (!socialHandle.trim()) {
    return "Please enter your social media username.";
  }
  return null;
}

function useClaimSubmission(onSuccess: () => void) {
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (payload: {email: string; name: string; socialPlatform: string; socialHandle: string; captchaToken: string}) => {
    const validationError = validateClaim(payload.email, payload.socialPlatform, payload.socialHandle);
    if (validationError !== null) {
      setError(validationError);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await claimFestiveGift({
        email: payload.email.trim(),
        name: payload.name.trim() || undefined,
        socialPlatform: payload.socialPlatform,
        socialHandle: payload.socialHandle.trim(),
        captchaToken: payload.captchaToken,
      });
      markGiftClaimed();
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return {error, submitting, submit};
}

export function FestiveClaimForm({onSuccess}: FestiveClaimFormProps) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [socialPlatform, setSocialPlatform] = useState("");
  const [socialHandle, setSocialHandle] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const {error, submitting, submit} = useClaimSubmission(onSuccess);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submit({email, name, socialPlatform, socialHandle, captchaToken});
  };

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-4 text-left" noValidate>
      <FestiveField
        id="festive-email"
        label="Email"
        type="email"
        value={email}
        placeholder="you@company.com"
        required
        onChange={setEmail}
      />
      <FestiveField id="festive-name" label="Full Name (optional)" type="text" value={name} placeholder="Jane Doe" onChange={setName} />
      <SocialPlatformSelect value={socialPlatform} onChange={setSocialPlatform} />
      {socialPlatform === "" ? null : (
        <FestiveField
          id="festive-handle"
          label={`${socialPlatform} username`}
          type="text"
          value={socialHandle}
          placeholder="@yourhandle"
          required
          onChange={setSocialHandle}
        />
      )}
      <TurnstileWidget onToken={setCaptchaToken} />

      {error === null ? null : (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}

      <FestiveSubmitButton submitting={submitting} />
    </form>
  );
}
