'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSiteAnalytics } from '@/hooks/useSiteAnalytics';
import styles from './grace-chat.module.css';

const loadAdvisor = () => import('@/components/landing/ChatOverlay');
function warmAdvisor() {
  void loadAdvisor().catch(() => {});
}

// Keep the existing advisor and homepage analytics when replacing LandingShell.
export function GraceChat() {
  const [open, setOpen] = useState(false);
  const [ChatOverlay, setOverlay] = useState<typeof import('@/components/landing/ChatOverlay').ChatOverlay | null>(null);
  const [failed, setFailed] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const { onSectionEnter, onChatOpen, onCtaClick, getSessionId } = useSiteAnalytics();
  const close = useCallback(() => {
    dialog.current?.close();
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }, []);

  // Open before the input measures its placeholder on narrow screens.
  useLayoutEffect(() => {
    if (open && ChatOverlay) dialog.current?.showModal();
  }, [open, ChatOverlay]);

  useEffect(() => {
    if (!open || ChatOverlay) return;
    let cancelled = false;
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        cancelled = true;
        close();
      }
    };
    document.addEventListener('keydown', dismiss);
    void loadAdvisor().then(({ ChatOverlay: Overlay }) => {
      if (!cancelled) setOverlay(() => Overlay);
    }).catch(() => {
      if (cancelled) return;
      setFailed(true);
      close();
    });
    return () => {
      cancelled = true;
      document.removeEventListener('keydown', dismiss);
    };
  }, [open, ChatOverlay, close]);

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) onSectionEnter(entry.target.id || 'hero');
      }
    }, { threshold: .4 });
    document.querySelectorAll('#main > section').forEach(section => observer.observe(section));
    const trackLink = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a') : null;
      if (link && /^(https?:|mailto:)/.test(link.getAttribute('href') ?? '')) {
        onCtaClick(link.textContent?.trim() || link.href);
      }
    };
    document.addEventListener('click', trackLink);
    return () => {
      observer.disconnect();
      document.removeEventListener('click', trackLink);
    };
  }, [onSectionEnter, onCtaClick]);

  return <>
    <Button ref={trigger} variant="link" className="grace-link h-auto rounded-none border-0 bg-transparent p-0 font-normal"
      onFocus={warmAdvisor} onPointerEnter={warmAdvisor} aria-busy={open && !ChatOverlay} aria-haspopup="dialog"
      onClick={() => {
        if (open) return;
        setFailed(false);
        setOpen(true);
        onChatOpen();
      }}>
      {open && !ChatOverlay ? 'Opening Grace…' : 'Or meet Grace, our AI advisor'} <ArrowUpRight size={14} />
    </Button>
    {failed && <span role="alert">Grace couldn’t load. Please try again.</span>}
    {open && ChatOverlay && createPortal(
      <dialog ref={dialog} aria-label="Grace, our AI advisor" className={styles.advisor} onCancel={close}>
        <ChatOverlay open onClose={close} getSessionId={getSessionId} />
      </dialog>,
      document.body,
    )}
  </>;
}
