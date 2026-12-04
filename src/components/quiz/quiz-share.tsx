"use client";

import { useState } from "react";
import { Check, MessageCircle, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { QuizCopy } from "@/lib/quiz";

export function QuizShare({
  text,
  whatsappLabel,
  copy,
}: {
  text: string;
  whatsappLabel: string;
  copy: QuizCopy;
}) {
  const [copied, setCopied] = useState(false);
  const link = () => `${window.location.origin}/quiz`;

  function shareToWhatsApp() {
    window.open(
      `https://wa.me/?text=${encodeURIComponent(`${text} ${link()}`)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  // The system share sheet covers Instagram, TikTok, X and the rest; browsers
  // without one get the message copied instead.
  async function shareElsewhere() {
    try {
      if (navigator.share) {
        await navigator.share({ text, url: link() });
      } else {
        await navigator.clipboard.writeText(`${text} ${link()}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      // Share sheet dismissed or clipboard blocked: nothing to recover.
    }
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <Button type="button" variant="black" className="w-full" onClick={shareToWhatsApp}>
        <MessageCircle className="size-4" />
        {whatsappLabel}
      </Button>
      <Button type="button" variant="outline" className="w-full" onClick={shareElsewhere}>
        {copied ? <Check className="size-4" /> : <Share2 className="size-4" />}
        <span aria-live="polite">{copied ? copy.shareCopied : copy.shareOtherButton}</span>
      </Button>
    </div>
  );
}
