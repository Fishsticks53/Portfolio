"use client";

// Two phones: an invite is accepted, the server checks membership, then the room connects.
import { useEffect, useRef, useState } from "react";

// How long each step holds: invite, checking, connected, then one message at a time.
// It plays once and stays on the last step; under 5 seconds, so it needs no pause control.
const HOLD = [1200, 1400, 550, 550, 550];
const DONE = HOLD.length;

export function Space7() {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(DONE);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (!ref.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => {
      setSeen(e.isIntersecting);
      if (e.isIntersecting) setStep(0);
    }, { threshold: 0.4 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!seen || step === DONE) return;
    const t = setTimeout(() => setStep((s) => s + 1), HOLD[step]);
    return () => clearTimeout(t);
  }, [seen, step]);

  return (
    <div className="demo s7" ref={ref} role="group" aria-label="Space7 mobile app animated example">
      <div className="s7-phones">
        <div className="s7-phone" role="group" aria-label="Space7 invite on a phone">
          <div className="s7-screen">
            <div className="s7-statusbar"><b>9:41</b><span className="s7-signal"><i /><i /><i /></span></div>
            <div className="s7-appbar"><b className="s7-wordmark">space7</b><span className="s7-menu" aria-hidden="true" /></div>
            <div className="s7-joinflow">
              <div className={`s7-state${step === 0 ? " active" : ""}`} aria-hidden={step !== 0}>
                <span className="s7-emblem">S7</span>
                <span className="s7-eyebrow">SPACE INVITE</span>
                <h4>Design circle</h4>
                <p>Maya invited you to join this space.</p>
                <span className="s7-join">Join space</span>
                <small>Shared by invite link</small>
              </div>
              <div className={`s7-state${step === 1 ? " active" : ""}`} aria-hidden={step !== 1}>
                <span className="s7-verify-mark"><i /></span>
                <span className="s7-eyebrow">SECURE JOIN</span>
                <h4>Checking membership</h4>
                <p>Verifying your access before connecting to chat.</p>
                <span className="s7-verify-line"><i /></span>
              </div>
              <div className={`s7-state${step >= 2 ? " active" : ""}`} aria-hidden={step < 2}>
                <span className="s7-verify-mark ok"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10 4 4 8-8" /></svg></span>
                <span className="s7-eyebrow">SPACE7</span>
                <h4>You’re in</h4>
                <p>Membership verified. The chat is ready.</p>
                <span className="s7-join">Open chat</span>
              </div>
            </div>
            <div className="s7-home" />
          </div>
        </div>
        <div className={`s7-sync${seen && step >= 2 ? " active" : ""}`} aria-hidden="true"><i /></div>
        <div className="s7-phone" role="group" aria-label="Space7 live chat on a second phone">
          <div className="s7-screen">
            <div className="s7-statusbar"><b>9:41</b><span className="s7-signal"><i /><i /><i /></span></div>
            <div className="s7-appbar"><i className="s7-back" /><span className="s7-room-mark">D</span><div><b>Design circle</b><small>Space7</small></div><span className="s7-more" aria-hidden="true"><i /><i /><i /></span></div>
            <div className="s7-thread">
              <span className="s7-day">TODAY</span>
              <div className={`s7-message${step >= 3 ? "" : " waiting"}`}><span className="s7-name">Maya</span><p>Welcome to the space!</p></div>
              <div className={`s7-message out${step >= 4 ? "" : " waiting"}`}><span className="s7-name">You</span><p>Thanks! Happy to be here.</p></div>
              <div className={`s7-message third${step >= 5 ? "" : " waiting"}`}><span className="s7-name">Maya</span><p>Great to have you with us.</p></div>
            </div>
            <div className="s7-composer"><span>Message the space</span><i /></div>
            <div className="s7-home" />
          </div>
        </div>
      </div>
    </div>
  );
}
