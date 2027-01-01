import { useState } from "react";
import { LINKS, PROFILE } from "@/content";
import Arrow from "./Arrow";
import Clock from "./Clock";

export default function Contact() {
  const [status, setStatus] = useState("Copy email");
  const [email, ...socials] = LINKS;
  async function copy() {
    try {
      await navigator.clipboard.writeText(email.handle);
      setStatus("Copied");
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(document.querySelector(".email"));
      setStatus("Email selected");
    }
  }
  return (
    <main className="contact-page">
      <div className="contact-inner">
        <section>
          <p className="micro">{PROFILE.name} · {PROFILE.place}</p>
          <h1>Get in touch</h1>
          <a className="email" href={email.href}>{email.handle} <Arrow diagonal /></a>
          <button className="copy" onClick={copy} aria-live="polite">{status}</button>
        </section>
        <ul className="contact">
          {socials.map((l) => (
            <li key={l.id}>
              <a href={l.href} target="_blank" rel="noreferrer">
                <span>{l.label}</span><span>{l.handle}</span><Arrow diagonal />
              </a>
            </li>
          ))}
        </ul>
        <Clock />
      </div>
    </main>
  );
}
