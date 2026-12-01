export const DEMO_QUESTION_IDS = ['wifi', 'checkout', 'parking', 'luggage', 'host'] as const;
export type DemoQuestionId = (typeof DEMO_QUESTION_IDS)[number];

export interface DemoChatLocale {
  eyebrow: string;
  title: string;
  subtitle: string;
  propertyName: string;
  propertyMeta: string;
  disclosure: string;
  chooseLabel: string;
  guestLabel: string;
  assistantLabel: string;
  typing: string;
  welcome: string;
  restart: string;
  allAsked: string;
  ctaLead: string;
  ctaBody: string;
  videoLead: string;
  questions: Record<DemoQuestionId, { question: string; answer: string }>;
}

export const demoChatContent: Record<'it' | 'en', DemoChatLocale> = {
  it: {
    eyebrow: 'Prova la demo',
    title: 'Fai una domanda, come farebbe un ospite.',
    subtitle: 'Scegli una domanda e guarda la risposta che riceve l’ospite. È un esempio guidato con risposte preimpostate, senza registrazione.',
    propertyName: 'Casa Rossa',
    propertyMeta: 'Struttura di esempio',
    disclosure: 'Simulazione illustrativa: struttura inventata e risposte già scritte. Non è una chat AI dal vivo e nessun messaggio viene inviato.',
    chooseLabel: 'Scegli una domanda',
    guestLabel: 'Ospite',
    assistantLabel: 'Assistente di Casa Rossa',
    typing: 'Sta scrivendo la risposta…',
    welcome: 'Benvenuto a Casa Rossa! Scegli qui sotto una domanda.',
    restart: 'Ricomincia',
    allAsked: 'Hai visto tutte le domande di esempio.',
    ctaLead: 'Lo vuoi per la tua struttura?',
    ctaBody: 'Lo prepariamo noi con le informazioni della tua casa.',
    videoLead: 'Preferisci un video?',
    questions: {
      wifi: {
        question: 'Qual è la password del Wi-Fi?',
        answer: 'La rete è “CasaRossa_Guest” e la password è “BenvenutiACasa!”. Le trovi anche sul cartoncino accanto al router, in soggiorno.',
      },
      checkout: {
        question: 'A che ora è il check-out?',
        answer: 'Il check-out è entro le 10:30. Lascia pure le chiavi sul tavolo della cucina e chiudi la porta alle tue spalle.',
      },
      parking: {
        question: 'Dove posso parcheggiare?',
        answer: 'C’è un posto auto gratuito nel cortile, a sinistra del cancello. In alternativa, le strisce bianche in via dei Tigli sono libere.',
      },
      luggage: {
        question: 'Posso lasciare i bagagli dopo il check-out?',
        answer: 'Sì, puoi lasciarli nel ripostiglio all’ingresso fino alle 15:00. Ricordati di chiudere a chiave la porta principale.',
      },
      host: {
        question: 'Come contatto l’host?',
        answer: 'Per qualsiasi cosa non trovi qui, ti passo volentieri i contatti dell’host. Nella tua struttura vedrebbe qui i recapiti che decidi tu di condividere.',
      },
    },
  },
  en: {
    eyebrow: 'Try the demo',
    title: 'Ask a question, the way a guest would.',
    subtitle: 'Pick a question and see the answer a guest would get. This is a guided example with prewritten answers. No registration needed.',
    propertyName: 'Casa Rossa',
    propertyMeta: 'Sample property',
    disclosure: 'Illustrative simulation: fictitious property and prewritten answers. This is not a live AI chat and no message is sent.',
    chooseLabel: 'Choose a question',
    guestLabel: 'Guest',
    assistantLabel: 'Casa Rossa assistant',
    typing: 'Writing the answer…',
    welcome: 'Welcome to Casa Rossa! Pick a question below.',
    restart: 'Start over',
    allAsked: 'You’ve seen all the sample questions.',
    ctaLead: 'Want this for your property?',
    ctaBody: 'We’ll prepare it with your home’s information.',
    videoLead: 'Prefer a video?',
    questions: {
      wifi: {
        question: 'What’s the Wi-Fi password?',
        answer: 'The network is “CasaRossa_Guest” and the password is “BenvenutiACasa!”. You can also find them on the card next to the router in the living room.',
      },
      checkout: {
        question: 'What time is check-out?',
        answer: 'Check-out is by 10:30. Just leave the keys on the kitchen table and close the door behind you.',
      },
      parking: {
        question: 'Where can I park?',
        answer: 'There’s a free parking space in the courtyard, left of the gate. Otherwise, the white-line spaces on Via dei Tigli are free.',
      },
      luggage: {
        question: 'Can I leave my luggage after check-out?',
        answer: 'Yes, you can leave it in the storage room by the entrance until 15:00. Please remember to lock the front door.',
      },
      host: {
        question: 'How do I contact the host?',
        answer: 'For anything you can’t find here, I’ll happily share the host’s contact details. For your property, this would show the contacts you choose to share.',
      },
    },
  },
};
