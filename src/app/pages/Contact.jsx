import { useState } from "react";
import { Mail, MapPin } from "lucide-react";
import { toast } from "sonner";
import FormField from "../components/FormField";

const supportEmail = "support@denimhub.pk";

export default function Contact() {
  const [errors, setErrors] = useState({});

  const handleSubmit = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = data.get("name").trim();
    const email = data.get("email").trim();
    const message = data.get("message").trim();
    const nextErrors = {};

    if (!name) nextErrors.name = "Enter your name.";
    if (!message) nextErrors.message = "Enter a message.";

    setErrors(nextErrors);
    const firstInvalid = Object.keys(nextErrors)[0];
    if (firstInvalid) {
      form.elements.namedItem(firstInvalid).focus();
      return;
    }

    const subject = encodeURIComponent("DENIM HUB support");
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    toast.success("Your message is ready. Send it from your email app.");
    window.location.href = `mailto:${supportEmail}?subject=${subject}&body=${body}`;
  };

  const clearError = ({ target: { name } }) => {
    setErrors((current) => current[name] ? { ...current, [name]: undefined } : current);
  };

  return (
    <div className="mx-auto min-h-[70vh] max-w-[1400px] px-6 pb-20 pt-32 sm:pt-36">
      <header className="mb-10 max-w-2xl border-l-4 border-shop-stitch pl-5">
        <h1 className="text-4xl font-black uppercase tracking-tight sm:text-6xl">Contact DENIM HUB</h1>
        <p className="mt-4 text-base leading-relaxed text-shop-muted">
          Need help picking a fit or have a question about your order? Tell us what you need.
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[2fr_1fr]">
        <section className="rounded-xl border border-shop-line bg-shop-panel p-6 sm:p-8" aria-labelledby="contact-form-title">
          <h2 id="contact-form-title" className="text-xl font-bold">Write to us</h2>
          <p className="mb-6 mt-2 text-sm text-shop-muted">
            The form prepares an email draft for you to send from your email app.
          </p>
          <form onSubmit={handleSubmit} className="denim-form space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField required name="name" label="Name" autoComplete="name" error={errors.name} onChange={clearError} />
              <FormField required type="email" name="email" label="Email address" autoComplete="email" />
            </div>
            <FormField required as="textarea" name="message" label="Message" rows={6} error={errors.message} onChange={clearError} />
            <button type="submit" className="shop-button rounded-md px-6 py-3 text-sm font-semibold">
              Compose email
            </button>
          </form>
        </section>

        <aside className="rounded-xl border border-shop-line bg-shop-panel p-6 sm:p-8" aria-labelledby="contact-details-title">
          <h2 id="contact-details-title" className="mb-6 text-xl font-bold">Contact details</h2>
          <dl className="space-y-5">
            <div className="grid grid-cols-[auto_1fr] items-start gap-x-3 gap-y-1">
              <Mail className="row-span-2 mt-0.5 size-4 text-shop-stitch" aria-hidden="true" />
              <dt className="text-sm text-shop-muted">Support email</dt>
              <dd className="break-all text-sm font-medium">
                <a href={`mailto:${supportEmail}`} className="underline underline-offset-4">{supportEmail}</a>
              </dd>
            </div>
            <div className="grid grid-cols-[auto_1fr] items-start gap-x-3 gap-y-1">
              <MapPin className="row-span-2 mt-0.5 size-4 text-shop-stitch" aria-hidden="true" />
              <dt className="text-sm text-shop-muted">Based in</dt>
              <dd className="text-sm font-medium">Lahore, Pakistan</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
