import Image from "next/image";
import Link from "next/link";
import { CaseStudyNav } from "./CaseStudyNav";
import SwiggyVisual from "./SwiggyVisuals";
import { swiggyShortCaseStudy } from "@/data/swiggy-agent-desk";
import styles from "./case-study.module.css";
import swiggy from "./swiggy-case-study.module.css";

const stageIds = ["research", "insights", "concept", "design", "outcome"];

function Statement({ statement }) {
  if (!statement) return null;
  return <p className={swiggy.statement}>{statement.text} {statement.accent}</p>;
}

export function SwiggyCaseStudy({ project, next }) {
  return <article className={`${styles.caseStudy} ${swiggy.case}`} data-case-study="swiggy-agent-workflow">
    <header className={styles.hero}>
      <Link href="/work" className={styles.textLink}>All work</Link>
      <div className={`${styles.heroArtwork} ${swiggy.heroArtwork}`}>
        <Image src="/portfolio/swiggy/cover.jpg" alt="Swiggy Agent Desk interface showing a support conversation, case information and policy checks"
          width={2760} height={960} sizes="(max-width: 700px) 90vw, 1000px" preload />
      </div>
      <h1>{project.title}</h1>
    </header>

    <div className={styles.overview}>
      <p className={styles.introduction}>{project.summary}</p>
      <dl className={swiggy.metadata}>
        <div><dt>Discipline</dt><dd>Enterprise SaaS</dd></div>
        <div><dt>Role</dt><dd>Interaction Designer</dd></div>
        <div><dt>Tools Used</dt><dd>Figma, FigJam, Claude</dd></div>
        <div><dt>Timeline</dt><dd>{project.duration}</dd></div>
      </dl>
      <div className={styles.framing}>
        <div><h2>Project brief</h2><p>{project.brief}</p></div>
        <div><h2>The problem</h2><p>{project.problem}</p></div>
      </div>
      <div className={swiggy.links}>
        {swiggyShortCaseStudy.endLinks.map(link => <a href={link.href} key={link.href}>{link.label}</a>)}
      </div>
    </div>

    <div className={styles.readingLayout}>
      <CaseStudyNav />
      <div className={styles.story}>
        {swiggyShortCaseStudy.sections.map((section, index) => <section key={section.id} id={stageIds[index]} className={styles.stage} aria-labelledby={`${stageIds[index]}-title`}>
          <h2 id={`${stageIds[index]}-title`}>{section.heading}</h2>
          <div className={swiggy.stageCopy}>{section.intro.map(text => <p key={text}>{text}</p>)}</div>
          <Statement statement={section.open} />
          {section.parts.map(part => <div key={part.heading} className={swiggy.part}>
            <h3>{part.heading}</h3>
            <div className={swiggy.stageCopy}>{part.text.map(text => <p key={text}>{text}</p>)}</div>
            {part.visual && <div className={swiggy.visual}><SwiggyVisual v={part.visual} /></div>}
          </div>)}
          <Statement statement={section.close} />
        </section>)}
        <div className={swiggy.links}>
          {swiggyShortCaseStudy.endLinks.map(link => <a href={link.href} key={link.href}>{link.label}</a>)}
        </div>
      </div>
    </div>
    <div className={styles.caseEnd}>
      <Link href="/work" className={styles.textLink}>All work</Link>
      {next && <Link href={`/work/${next.slug}`} className={styles.nextCase}>Next project<span>{next.title}</span></Link>}
    </div>
  </article>;
}
