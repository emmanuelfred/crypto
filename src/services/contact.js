// Sends the contact form. With no backend yet (VITE_API_URL is empty) it opens
// the visitor's email app with the message filled in.
import { SITE } from "@/config/site";

const API = import.meta.env.VITE_API_URL;

export async function sendMessage({ name, email, message }) {
  if (API) {
    const response = await fetch(`${API}/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, message }),
    });
    if (!response.ok) throw new Error("Your message was not sent. Try again.");
    return "sent";
  }
  const subject = encodeURIComponent(`${SITE.name}: message from ${name}`);
  const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
  window.location.href = `mailto:${SITE.contact.email}?subject=${subject}&body=${body}`;
  return "email";
}
