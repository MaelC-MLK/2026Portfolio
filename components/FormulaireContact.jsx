"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import s from "./film.module.css";

export default function FormulaireContact({ endpoint, email }) {
  const [etat, setEtat] = useState("repos");

  async function envoyer(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setEtat("envoi");
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      setEtat("ok");
    } catch {
      setEtat("erreur");
    }
  }

  return (
    <form className={s.formulaire} onSubmit={envoyer}>
      <label htmlFor="nom">Nom</label>
      <input id="nom" name="nom" type="text" autoComplete="name" required maxLength={100} />

      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" autoComplete="email" required maxLength={200} />

      <label htmlFor="message">Message</label>
      <textarea id="message" name="message" rows={5} required maxLength={5000} />

      {/* Piège à robots Formspree, invisible pour les humains */}
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" style={{ display: "none" }} />

      <button type="submit" className="bouton" disabled={etat === "envoi"}>
        <Send size={16} strokeWidth={1.5} aria-hidden="true" />
        {etat === "envoi" ? "Envoi en cours" : "Envoyer"}
      </button>

      <p role="status" className={s.formulaireEtat}>
        {etat === "ok" && "Message reçu. Je vous réponds rapidement."}
        {etat === "erreur" && (
          <>Le message n'est pas parti. Écrivez moi directement à <a href={`mailto:${email}`}>{email}</a>.</>
        )}
      </p>
    </form>
  );
}
