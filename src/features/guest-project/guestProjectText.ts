/** Texts of the visitor project (RO / EN / NL). */
import type { LocalText } from "@/features/design/rules/types";

export const GUEST_TEXT = {
  title: { ro: "Păstrează proiectul", en: "Keep your project", nl: "Bewaar je project" },
  ask: {
    ro: "Fă-ți un cont gratuit ca să păstrezi proiectul și să îl deschizi de pe orice telefon.",
    en: "Create a free account to keep your project and open it on any phone.",
    nl: "Maak een gratis account om je project te bewaren en op elke telefoon te openen.",
  },
  onlyHere: {
    ro: "Fără cont, proiectul rămâne doar în acest browser. Dacă ștergi datele browserului, se pierde.",
    en: "Without an account, the project stays only in this browser. If you clear the browser data, it is lost.",
    nl: "Zonder account blijft het project alleen in deze browser. Als je de browsergegevens wist, is het weg.",
  },
  create: { ro: "Creează cont", en: "Create account", nl: "Account maken" },
  signIn: { ro: "Am deja cont", en: "I have an account", nl: "Ik heb al een account" },
  without: { ro: "Continuă fără cont", en: "Continue without an account", nl: "Verder zonder account" },
  savedHere: { ro: "Salvat doar în acest browser.", en: "Saved only in this browser.", nl: "Alleen in deze browser opgeslagen." },
  headerNote: { ro: "Doar în acest browser", en: "Only in this browser", nl: "Alleen in deze browser" },
  headerSave: { ro: "Salvează", en: "Save", nl: "Opslaan" },
  entryNote: {
    ro: "Nu ai nevoie de cont ca să începi. Fără cont, proiectul rămâne doar în acest browser.",
    en: "You do not need an account to start. Without one, the project stays only in this browser.",
    nl: "Je hebt geen account nodig om te beginnen. Zonder account blijft het project alleen in deze browser.",
  },
  resume: { ro: "Continuă proiectul început", en: "Continue the project you started", nl: "Ga verder met je project" },
  useTitle: { ro: "Ai deja un proiect început", en: "You already have a project", nl: "Je hebt al een project" },
  useReplace: {
    ro: "Proiectul e salvat doar în acest browser. Dacă pornești de la modelul ales, cel vechi se înlocuiește.",
    en: "It is saved only in this browser. If you start from the model you chose, it replaces the old one.",
    nl: "Het staat alleen in deze browser. Als je met het gekozen model begint, vervangt dat het oude.",
  },
  useStart: { ro: "Înlocuiește-l cu acest model", en: "Replace it with this model", nl: "Vervang het door dit model" },
  close: { ro: "Închide", en: "Close", nl: "Sluiten" },

  found: {
    ro: "În acest browser e un proiect început fără cont. Îl păstrezi în contul tău?",
    en: "This browser has a project started without an account. Keep it in your account?",
    nl: "In deze browser staat een project dat zonder account is begonnen. Wil je het in je account bewaren?",
  },
  keep: { ro: "Da, păstrează-l", en: "Yes, keep it", nl: "Ja, bewaren" },
  notNow: { ro: "Nu acum", en: "Not now", nl: "Niet nu" },
  saving: { ro: "Îți salvăm proiectul în cont…", en: "Saving your project to your account…", nl: "Je project wordt in je account opgeslagen…" },
  limit: {
    ro: "Contul tău are deja {n} proiecte active, cât permite planul. Proiectul nu s-a pierdut: rămâne în acest browser. Șterge un proiect sau schimbă planul, apoi încearcă din nou.",
    en: "Your account already has {n} active projects, the most your plan allows. Your project is not lost: it stays in this browser. Delete a project or change your plan, then try again.",
    nl: "Je account heeft al {n} actieve projecten, het maximum van je plan. Je project is niet weg: het blijft in deze browser. Verwijder een project of wijzig je plan en probeer het opnieuw.",
  },
  failed: {
    ro: "Nu am putut salva proiectul în cont. Nu s-a pierdut: rămâne în acest browser. Încearcă din nou.",
    en: "We could not save the project to your account. It is not lost: it stays in this browser. Please try again.",
    nl: "We konden het project niet in je account opslaan. Het is niet weg: het blijft in deze browser. Probeer het opnieuw.",
  },
  retry: { ro: "Încearcă din nou", en: "Try again", nl: "Opnieuw proberen" },
  myProjects: { ro: "Proiectele mele", en: "My projects", nl: "Mijn projecten" },
  backToAnnex: { ro: "Înapoi la proiect", en: "Back to the project", nl: "Terug naar het project" },

  checkEmail: {
    ro: "Ți-am trimis un email. Deschide linkul din el ca să confirmi contul.",
    en: "We sent you an email. Open the link in it to confirm your account.",
    nl: "We hebben je een e-mail gestuurd. Open de link om je account te bevestigen.",
  },
  checkEmailSameBrowser: {
    ro: "Deschide linkul pe acest dispozitiv, în același browser: proiectul tău e aici. Dacă îl deschizi în altă parte, intră apoi în cont din acest browser.",
    en: "Open the link on this device, in the same browser: your project is here. If you open it elsewhere, then sign in from this browser.",
    nl: "Open de link op dit apparaat, in dezelfde browser: je project staat hier. Open je hem ergens anders, log dan daarna in via deze browser.",
  },
} satisfies Record<string, LocalText>;
