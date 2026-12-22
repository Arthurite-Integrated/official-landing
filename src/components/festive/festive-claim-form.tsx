import {useState, type FormEvent} from "react";
import {ArrowRight} from "lucide-react";
import {z} from "zod";

import {TurnstileWidget} from "#/components/festive/turnstile-widget.tsx";
import {Input} from "#/components/ui/input.tsx";
import {claimFestiveGift} from "#/lib/api/endpoints.ts";
import {markGiftClaimed} from "#/lib/festive/gift-state.ts";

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

export function FestiveClaimForm({onSuccess}: FestiveClaimFormProps) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = emailSchema.safeParse(email.trim());
    if (!parsed.success) {
      setError("Please enter a valid email address.");
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await claimFestiveGift({email: parsed.data, name: name.trim() || undefined, captchaToken});
      markGiftClaimed();
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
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
