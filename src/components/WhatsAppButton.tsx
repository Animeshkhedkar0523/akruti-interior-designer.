import React from 'react';
import { MessageCircle } from 'lucide-react';
import { getWhatsAppHref } from '../data/siteData';

export const WhatsAppButton: React.FC = () => {
  return (
    <a
      href={getWhatsAppHref()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Akruti Interior Designer on WhatsApp"
      className="fixed bottom-5 right-5 z-40 group flex items-center gap-2.5 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white shadow-[0_12px_30px_-8px_rgba(37,211,102,0.55)] pl-3.5 pr-4 py-3 transition-all duration-300 hover:-translate-y-1"
    >
      <MessageCircle className="w-5 h-5 fill-current" />
      <span className="text-xs font-semibold tracking-wide hidden sm:inline">WhatsApp</span>
    </a>
  );
};
