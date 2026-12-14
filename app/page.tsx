import Showcase, {Header,Scene} from "@/components/Showcase";

import Projects from "@/components/Projects";
import Contact from "@/components/Contact";
import Footer, {trailheadUrl} from "@/components/Footer";
import "./folio.css";

const skills=[
  ["Sketch","Design & collaboration",[
    "User flows, responsive layouts, Flutter, React Native, TypeScript",
    "Problem solving, communication, team collaboration"
  ]],
  ["Structure","Development & infrastructure",[
    "Python, SQL, React, Next.js, Node.js, FastAPI, REST APIs, JWT authentication, Playwright",
    "PostgreSQL, MongoDB, Supabase, Firebase, Docker, AWS, Vercel, GitHub"
  ]],
  ["Code","AI, machine learning & CRM",[
    "Deep learning, NLP, scikit-learn, PyTorch, TensorFlow",
    "Multi-agent systems, LangGraph, prompt engineering, LLM APIs (Gemini, Claude, Groq, OpenAI), ElevenLabs",
    "Salesforce Agentforce for Sales and Service, Agentforce Builder, Prompt Builder, prompt templates"
  ]],
] as const;

export default function Home() {
  return (
    <>
      <Header/>
      <main>
        <Showcase />
        <section id="observer" aria-label="The observer">
          <div className="eye-pin">
            <Scene kind="eye"/>
            <div className="eye-info">Observer<br/>Light follows the cursor</div>
            <div className="eye-story">
              <p>An eye observes reality.</p>
              <p>Only light makes it visible.</p>
              <p>Then it breaks it into cubes.</p>
              <p>That&rsquo;s where every project begins.</p>
            </div>
          </div>
        </section>
        <section id="skills">
          <div className="skills-pin">
            <div className="skill-text">
              <div className="folio-label">01 / Skills</div>
              <h2>From first <br/>sketch to <br/>production push.</h2>
              <div className="skill-options" role="group" aria-label="Skill visualizations">
                {skills.map(([stage,title,lines],i)=><button type="button" key={stage} aria-pressed={i===0}>
                  <small>0{i+1} &middot; {stage}</small>
                  <strong>{title}</strong>
                  {lines.map(line=><span key={line}>{line}</span>)}
                </button>)}
              </div>
            </div>
            <Scene cube/>
            <aside aria-hidden><span>Sketch &middot; Wireframe</span><span>Structure &middot; Cubes</span><span>Code &middot; Characters</span></aside>
          </div>
        </section>
        <Projects />
        <section className="profile" id="about">
          <figure className="bust" aria-label="Particle portrait of Atharva Sarnaik"><Scene kind="portrait"/></figure>
          <div>
            <div className="folio-label">03 / About</div><h2>About me.</h2>
            <p>I&apos;m a final-year AI and Data Science student in Kolhapur. I enjoy figuring out how software should respond when a model makes a mistake, a sensor goes quiet or a website changes. I&apos;m also exploring how Salesforce agents can work with CRM data.</p>
            <div className="profiles">
              <a href="https://github.com/Atharva-Sarnaik">GitHub ↗</a>
              <a href="https://www.linkedin.com/in/atharva-sarnaik-b9a2b627b/">LinkedIn ↗</a>
              <a href={trailheadUrl}>Trailhead &#8599;</a>
            </div>
          </div>
        </section>
        <section id="education">
          <div className="folio-label">04 / Background</div>
          <h2>Education<br/>&amp; awards.</h2>
          <dl>
            <div><dt>2023 &mdash; 2027</dt><dd>B.Tech in Artificial Intelligence and Data Science<small>Government College of Engineering, Kolhapur</small></dd></div>
            <div><dt>Hackathons</dt><dd>Dimension X<small>Finalist</small>SKN Sinhgad<small>Top 8 of 125+ teams</small>Hackathon 2025<small>Special Appreciation</small></dd></div>
            <div><dt>Credentials</dt><dd>Oracle<small>Generative AI Professional</small>Salesforce<small>Agentblazer Champion &rsquo;26 &middot; Prompt Builder Templates superbadge</small></dd></div>
          </dl>
        </section>
        <Contact />
      </main>
      <Footer />
    </>
  );
}
