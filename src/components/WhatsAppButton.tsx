import { IconWhatsApp } from "./icons";

export function WhatsAppButton() {
  const number = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "21210591514").replace(/\D/g, "");
  const text = encodeURIComponent("Hello NEBULA, I have a question about your fragrances.");
  return (
    <a
      href={`https://wa.me/${number}?text=${text}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with NEBULA on WhatsApp"
      className="fixed bottom-24 end-4 z-40 grid h-12 w-12 place-items-center rounded-full bg-[#1f9d55] text-white shadow-2xl shadow-black/50 transition hover:scale-105 hover:bg-[#25b562] md:bottom-6 md:end-5 md:h-14 md:w-14"
    >
      <IconWhatsApp className="h-6 w-6 md:h-7 md:w-7" />
    </a>
  );
}
