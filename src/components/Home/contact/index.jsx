import { useState } from "react";
import toast from "react-hot-toast";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { SITE } from "@/config/site";
import { sendMessage } from "@/services/contact";

const field =
  "w-full rounded-lg border border-white/15 bg-darkmode/60 px-4 py-3 text-16 text-white outline-none placeholder:text-muted/50 focus:border-primary";

const Contact = () => {
  const [sending, setSending] = useState(false);
  const { email, phone, whatsapp, address } = SITE.contact;
  const channels = [
    email && { Icon: Mail, label: email, href: `mailto:${email}` },
    phone && { Icon: Phone, label: phone, href: `tel:${phone}` },
    whatsapp && {
      Icon: MessageCircle,
      label: "Chat on WhatsApp",
      href: whatsapp,
    },
    address && { Icon: MapPin, label: address },
  ].filter(Boolean);

  const submit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    setSending(true);
    try {
      const result = await sendMessage(
        Object.fromEntries(new FormData(form).entries()),
      );
      if (result === "sent") {
        form.reset();
        toast.success("Message sent");
      } else {
        toast("Opening your email app");
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="relative scroll-mt-16 pt-10 pb-20">
      <div className="container mx-auto lg:max-w-screen-xl px-4">
        <div className="grid gap-10 rounded-3xl border border-white/10 bg-dark_grey/80 p-6 backdrop-blur-md sm:p-12 lg:grid-cols-2">
          <div>
            <p className="text-muted sm:text-28 text-18 mb-3">
              Contact <span className="text-primary">us</span>
            </p>
            <h2 className="text-white sm:text-40 text-30 font-medium mb-4">
              Ask before you invest.
            </h2>
            <p className="text-muted text-opacity-70 text-18 max-w-md">
              Questions about plans, fees, risk or withdrawals? Send us a
              message.
            </p>
            <ul className="mt-8 space-y-4">
              {channels.map(({ Icon, label, href }) => (
                <li key={label} className="flex items-center gap-4">
                  <span className="rounded-full bg-primary/20 p-3 text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  {href ? (
                    <a
                      href={href}
                      className="break-all text-16 text-white hover:text-primary"
                    >
                      {label}
                    </a>
                  ) : (
                    <span className="text-16 text-white">{label}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
          <form onSubmit={submit} className="space-y-4">
            <input
              name="name"
              required
              autoComplete="name"
              placeholder="Your name"
              aria-label="Your name"
              className={field}
            />
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="Email address"
              aria-label="Email address"
              className={field}
            />
            <textarea
              name="message"
              required
              rows={5}
              placeholder="Your message"
              aria-label="Your message"
              className={field}
            />
            <button
              type="submit"
              disabled={sending}
              className="w-full rounded-lg border border-primary bg-primary py-3 text-16 font-medium text-darkmode hover:bg-transparent hover:text-primary disabled:opacity-60"
            >
              Send message
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Contact;
