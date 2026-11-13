import type { GuideArticle } from './articles';
import type { Language } from '../i18n/translations';

export const propertyDaysArticle: Record<Language, GuideArticle> = {
  it: {
    slug: 'property-days-2026-host-founder',
    category: 'experience',
    publishedAt: '2026-11-13',
    title: 'Property Days 2026: cosa mi porto a casa, da host e founder',
    description: 'Il racconto di Sam dal Property Days 2026 al Museo M9 di Mestre: due giornate di confronto sull’ospitalità, vissute da host e founder di NextSphere.',
    teaser: 'Due giornate al Museo M9 di Mestre, tra il lavoro quotidiano di chi ospita e le idee di chi sviluppa nuovi strumenti per il settore.',
    cover: {
      src: '/blog/property-days-badge.webp',
      width: 1152,
      height: 1536,
      alt: 'Il badge di partecipazione di NextSphere al Property Days 2026 al Museo M9 di Mestre.',
      caption: 'Il mio badge di partecipazione al Property Days, 9–10 novembre 2026. Foto personale.',
    },
    introduction: [
      'Quando gestisci affitti brevi, le giornate si riempiono facilmente di cose concrete: un arrivo da organizzare, un messaggio a cui rispondere, un imprevisto da risolvere. Anche quando tutto funziona, c’è quasi sempre qualcosa che richiede la tua attenzione. E trovare il tempo per fermarsi a guardare il proprio lavoro da una prospettiva diversa non è così scontato.',
      'Il 9 e 10 novembre ho partecipato al Property Days 2026, al Museo M9 di Mestre. Ho seguito l’evento con i due punti di vista che accompagnano anche il mio lavoro: quello di chi gestisce affitti brevi e turistici e quello del founder di NextSphere, un progetto nato proprio da un’esigenza vissuta in prima persona.',
    ],
    sections: [
      {
        heading: 'Fuori dalle proprie strutture, dentro un confronto più ampio',
        paragraphs: [
          'La prima cosa che mi ha colpito è stata l’affluenza. Vedere tante persone interessate allo stesso settore dà una dimensione diversa a un’attività che, nella quotidianità, affrontiamo spesso concentrandoci sulle nostre strutture e sulle nostre responsabilità.',
          'Se sei un host, probabilmente conosci quella sensazione: mentre organizzi il prossimo arrivo, stai già pensando a ciò che potrebbe servire agli ospiti durante il soggiorno. Il lavoro non si esaurisce con una prenotazione confermata. Ci sono informazioni da condividere, tempi da incastrare e persone da far sentire a proprio agio.',
          'Ritrovarmi in un contesto così partecipato mi ha permesso di allargare lo sguardo. Non per allontanarmi da quelle esigenze concrete, ma per osservarle anche all’interno di un settore fatto di attività, competenze e prospettive differenti.',
        ],
        image: {
          src: '/blog/property-days-auditorium.webp',
          width: 1536,
          height: 1152,
          alt: 'Vista dell’auditorium del Museo M9 durante il Property Days 2026, con le persone riconoscibili oscurate.',
          caption: 'Un momento del Property Days al Museo M9. Foto personale; persone riconoscibili oscurate.',
        },
      },
      {
        heading: 'Dalle grandi piattaforme alle startup',
        paragraphs: [
          'Mi ha interessato anche l’attenzione dedicata all’evento da realtà come Booking e Airbnb, accanto alle startup e alle altre aziende presenti. Vedere questi mondi nello stesso contesto è stato uno degli aspetti più significativi delle due giornate.',
          'Da una parte ci sono piattaforme che fanno parte del lavoro di moltissimi host. Dall’altra, realtà più giovani che cercano di sviluppare strumenti e servizi per esigenze specifiche. Non significa che ogni proposta sia adatta a tutti: chi gestisce una struttura deve valutarla rispetto al proprio modo di lavorare, ai propri ospiti e alle proprie priorità.',
          'È proprio questa varietà che ho trovato interessante. Per chi, come me, lavora anche a un nuovo progetto, osservare il settore significa tenere insieme due domande: che cosa si può sviluppare e che cosa serve davvero a chi dovrà usarlo ogni giorno.',
        ],
      },
      {
        heading: 'Il mio punto di partenza resta il lavoro da host',
        paragraphs: [
          'NextSphere è nato da un problema molto concreto: il tempo dedicato a rispondere alle domande degli ospiti, spesso ripetitive, talvolta in un’altra lingua o in momenti in cui non potevo essere tempestivo.',
          'La difficoltà non era la singola domanda. Per l’ospite, chiedere un’informazione è naturale. La difficoltà era interrompere più volte quello che stavo facendo, sapendo allo stesso tempo quanto fosse importante dare una risposta chiara e farlo sentire seguito.',
          'Questo continua a essere il mio riferimento quando penso alla tecnologia per l’ospitalità. Non mi interessa sostituire il rapporto con le persone. Mi interessa rendere più accessibili le informazioni pratiche, così da lasciare all’host maggiore attenzione per le situazioni che richiedono davvero il suo intervento.',
        ],
      },
      {
        heading: 'Tornare alla quotidianità con uno sguardo più ampio',
        paragraphs: [
          'Di queste due giornate mi porto a casa soprattutto il valore del confronto: vedere l’interesse delle persone, ascoltare prospettive differenti e osservare l’attenzione che aziende grandi e piccole dedicano all’ospitalità.',
          'Il punto, per me, non è tornare da un evento con una lista di strumenti da adottare. È tornare alle proprie strutture con qualche domanda più precisa: che cosa sta funzionando? Che cosa rende il lavoro più complicato del necessario? Dove possiamo rendere l’esperienza più semplice, per noi e per gli ospiti?',
        ],
      },
    ],
    conclusion: [
      'È da queste domande che voglio continuare a partire, sia come host sia nel lavoro su NextSphere. Perché dietro ogni soluzione utile dovrebbe esserci prima di tutto una situazione reale, di quelle che chi ospita riconosce subito.',
    ],
  },
  en: {
    slug: 'property-days-2026-host-founder',
    category: 'experience',
    publishedAt: '2026-11-13',
    title: 'Property Days 2026: what I take away as a host and founder',
    description: 'Sam reflects on Property Days 2026 at the M9 Museum in Mestre: two days exploring hospitality from his perspective as a host and NextSphere founder.',
    teaser: 'Two days at the M9 Museum in Mestre, connecting the everyday work of hosting with the ideas behind new tools for the sector.',
    cover: {
      src: '/blog/property-days-badge.webp',
      width: 1152,
      height: 1536,
      alt: 'NextSphere’s attendee badge for Property Days 2026 at the M9 Museum in Mestre.',
      caption: 'My attendee badge for Property Days, 9–10 November 2026. Personal photograph.',
    },
    introduction: [
      'When you manage short-term rentals, your days quickly fill with practical tasks: arranging an arrival, answering a message, dealing with something unexpected. Even when everything is running smoothly, there is almost always something that needs your attention. Finding time to pause and look at your work from a different perspective is not something you can take for granted.',
      'On 9 and 10 November, I attended Property Days 2026 at the M9 Museum in Mestre. I followed the event from the two perspectives that also shape my work: as someone who manages short-term and holiday rentals, and as the founder of NextSphere, a project born out of a need I experienced myself.',
    ],
    sections: [
      {
        heading: 'Stepping outside your properties and into a wider conversation',
        paragraphs: [
          'The first thing that struck me was the turnout. Seeing so many people interested in the same sector brings a different dimension to work we often approach by focusing on our own properties and responsibilities.',
          'If you are a host, you probably know the feeling: while arranging the next arrival, you are already thinking about what your guests might need during their stay. The work does not end with a confirmed booking. There is information to share, schedules to coordinate and people to help feel at home.',
          'Being in such a well-attended setting allowed me to take a broader view. Not to move away from those practical needs, but to consider them within a sector made up of different businesses, skills and perspectives.',
        ],
        image: {
          src: '/blog/property-days-auditorium.webp',
          width: 1536,
          height: 1152,
          alt: 'The auditorium at the M9 Museum during Property Days 2026, with identifiable people obscured.',
          caption: 'A moment from Property Days at the M9 Museum. Personal photograph; identifiable people obscured.',
        },
      },
      {
        heading: 'From major platforms to startups',
        paragraphs: [
          'I was also interested in the attention given to the event by companies such as Booking and Airbnb, alongside startups and the other businesses present. Seeing these different worlds in the same setting was one of the most meaningful aspects of the two days.',
          'On one side are platforms that form part of many hosts’ everyday work. On the other are younger businesses developing tools and services for specific needs. That does not mean every offering suits everyone: as hosts, we need to assess it against the way we work, our guests and our priorities.',
          'That variety is exactly what I found interesting. For someone like me, who is also working on a new project, observing the sector means keeping two questions in mind: what can we develop, and what do the people using it every day actually need?',
        ],
      },
      {
        heading: 'My starting point is still the work of hosting',
        paragraphs: [
          'NextSphere grew out of a very practical problem: the time spent answering guests’ questions, often repetitive, sometimes in another language or at times when I could not respond quickly.',
          'The difficulty was not the individual question. Asking for information is natural for a guest. The difficulty was repeatedly interrupting what I was doing, while knowing how important it was to give a clear answer and help that person feel looked after.',
          'That remains my reference point when I think about technology for hospitality. I am not interested in replacing relationships with people. I want practical information to be easier to access, leaving hosts more attention for situations that genuinely need their involvement.',
        ],
      },
      {
        heading: 'Returning to everyday work with a broader perspective',
        paragraphs: [
          'Above all, I take away the value of that exchange: seeing people’s interest, hearing different perspectives and observing the attention that businesses, large and small, are giving to hospitality.',
          'For me, the point is not to return from an event with a list of tools to adopt. It is to return to your properties with more focused questions: what is working? What makes the job more complicated than it needs to be? Where can we make the experience simpler, for ourselves and our guests?',
        ],
      },
    ],
    conclusion: [
      'Those are the questions I want to keep starting from, both as a host and in my work on NextSphere. Because behind every useful solution there should first be a real situation, the kind that anyone who hosts guests recognises straight away.',
    ],
  },
};
