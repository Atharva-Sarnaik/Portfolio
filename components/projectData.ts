export const projects = [
  {
    "name": "SENTINEL",
    "stack": "LangGraph / PyTorch",
    "description": "SENTINEL monitors 14 satellite telemetry channels and explains why an alert matters across power, thermal, attitude and communications systems.",
    "image": "/projects/sentinel.webp",
    slug: "sentinel", screens: 9, video: true,
    "repo": "sentinel",
    "detail": "Four LSTM autoencoders flag unusual readings using adaptive thresholds. The fusion engine checks for related signals across subsystems and sets alert severity before the language model writes an explanation. SQLite records each decision for review.",
    "role": "I led development of the fusion engine, LangGraph workflow and grounding verifier, along with the benchmark evaluation. I built checks that compare each explanation’s decision ID, severity and cited channels with the underlying evidence. If verification still fails after two retries, the system shows only the recorded evidence.",
    "results": "In our benchmark, the four specialist models achieved 97.67% accuracy versus 80.0% for a single LSTM autoencoder. End-to-end latency was 1.89 seconds. In a separate test, the verifier caught unsupported claims in all 18 scenarios."
  },
  {
    "name": "KoeScroll",
    "stack": "Gemini / ElevenLabs",
    "description": "A manga reader that orders panels, assigns distinct voices to characters and syncs reading progress across devices.",
    "image": "/projects/koescroll.webp",
    slug: "koescroll", screens: 2, video: false,
    "repo": "Koe-Scroll",
    "detail": "Gemini extracts dialogue from manga PDFs. A panel-ordering algorithm puts it in reading order before ElevenLabs voices the characters. Readers can switch devices without losing their place.",
    "role": "I built KoeScroll solo. I designed the panel-ordering algorithm, connected Gemini dialogue extraction to ElevenLabs voices and implemented reading progress sync across devices."
  },
  {
    "name": "QA Autopilot",
    "stack": "Playwright / Python",
    "description": "A browser agent that follows plain-English test goals and turns failed steps into bug reports.",
    "image": "/projects/qa-autopilot.webp",
    slug: "qa-autopilot", screens: 6, video: false,
    "repo": "QA-Autopilot",
    "detail": "Playwright carries out multi-step goals without hardcoded selectors. The agent checks for repeated actions and collects console errors, crashes and network failures for the final bug report.",
    "role": "I built QA Autopilot solo. I connected the language model to Playwright, added checks to stop repeated actions and tested the agent on pages whose structure changed between runs."
  },
  {
    "name": "VARUNA (ORCA)",
    "stack": "Weather intelligence / Team project",
    "description": "A marine decision support platform for fishing crews and coastal operators.",
    "image": "/projects/varuna-orca.webp",
    slug: "varuna-orca", screens: 3, video: false,
    "repo": null,
    "detail": "The team built a conversational interface for checking marine conditions, finding fishing zones and planning routes. Users can trace recommendations back to supporting evidence.",
    "role": "As Weather Intelligence & Resilience Lead, I worked on reliable weather feeds, calibrated model confidence against buoy observations and built alerts for nine Indian coastal zones."
  },
  {
    "name": "Jay Polymers OMS",
    "stack": "Flutter / Supabase / PostgreSQL",
    "description": "An order management system for Android and Windows that connects customers, sales reps, accountants and administrators.",
    "image": "/projects/jay-polymers.webp",
    slug: "jay-polymers", screens: 3, video: false,
    "repo": "jay_polymers_app",
    "detail": "Customers and sales reps can browse the catalogue and place orders. Accountants review discounts, generate PDF invoices and sync billing with Tally. Administrators manage pricing, approvals and product images.",
    "role": "As product owner and domain lead, I defined ordering and billing rules for all four roles, including how to handle missing prices in Tally exports. I tested the app on Windows PCs, Android phones and tablets, catching navigation and update issues. I also ran database migrations, chose Shorebird for app updates and managed signed releases and client distribution."
  },
  {
    "name": "Ambai Industries",
    "stack": "Business website",
    "description": "A mill website that introduces the business and helps visitors find contact information.",
    "image": "/projects/ambai-industries.webp",
    slug: "ambai-industries", screens: 2, video: true,
    "repo": "Ambai-Industries-Website",
    "detail": "Visitors can explore the mill, read about the business and find contact details through a dedicated enquiry page.",
    "role": "I designed and built the website independently, including the mill overview, navigation and contact page."
  }
];

