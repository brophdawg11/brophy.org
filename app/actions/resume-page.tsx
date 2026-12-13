import { css } from 'remix/component'
import type { Handle, RemixNode } from 'remix/component'
import { unsafeHTML } from 'remix/component'

import { imageHref } from '../images.ts'
import { inlineMarkdown, resumeData } from '../resume.ts'
import { withBase } from '../site-base.ts'
import { Document } from './document.tsx'
import { Shell } from './shell.tsx'

const centered = css({
  width: '100%',
  maxWidth: '1000px',
  minHeight: '100vh',
  margin: '0 auto',
})

const resume = css({
  '& li': { lineHeight: '125%', paddingBottom: '5px' },
  '& em': { fontStyle: 'italic' },
})

const header = css({
  display: 'grid',
  gridTemplateColumns: '1fr',
  borderBottom: '2px solid var(--orange)',
  padding: '15px',
  '@media (min-width: 768px)': { gridTemplateColumns: '2fr 10fr 3fr' },
  '@media print': { fontSize: '95%', padding: 0 },
})

const headshot = css({
  display: 'none',
  '@media (min-width: 768px)': { display: 'block' },
  '@media print': { display: 'none', marginRight: 0 },
})

const headshotImg = css({
  width: '75%',
  height: 'auto',
  borderRadius: '50%',
})

const info = css({
  textAlign: 'center',
  '@media (min-width: 768px)': { textAlign: 'left' },
})

const contact = css({
  textAlign: 'center',
  lineHeight: '1.5em',
  '@media (min-width: 768px)': { textAlign: 'right' },
})

const main = css({
  padding: '0 0.5em',
  '@media (min-width: 768px)': { padding: '0 20px' },
})

const section = css({
  display: 'grid',
  gridTemplateColumns: '1fr',
  padding: '10px 0',
  '@media (min-width: 768px)': { gridTemplateColumns: '1fr 3fr' },
  '&:not(:first-child)': { borderTop: '1px solid var(--grey)' },
})

const sectionTitle = css({
  fontStyle: 'italic',
  color: 'var(--orange)',
})

const subtitle = css({
  lineHeight: '1.4em',
  fontSize: '0.8em',
  fontStyle: 'italic',
  marginTop: '10px',
  color: 'var(--darkgrey)',
})

const skills = css({
  listStyleType: 'none',
  lineHeight: '1.25em',
})

const experience = css({ listStyleType: 'none' })

const discList = css({
  listStyleType: 'disc',
  listStylePosition: 'outside',
  padding: '5px 0 4px 20px',
})

const nestedDetails = css({
  listStyleType: 'circle',
  listStylePosition: 'outside',
  padding: '5px 0 4px 20px',
})

const nestedLine = css({ listStyleType: 'none' })

const education = css({ listStyleType: 'none' })

export function ResumePage() {
  let data = resumeData

  return () => (
    <Document
      title="Matt Brophy's Resume"
      description="Matt Brophy's Resume"
      canonicalPath="/resume"
    >
      <Shell>
        <div mix={centered}>
          <div mix={resume}>
            <div mix={header}>
              <div mix={headshot}>
                <img mix={headshotImg} src={imageHref(data.headshot)} alt={data.name} />
              </div>
              <div mix={info}>
                <h1>{data.name}</h1>
                <h2>{data.title}</h2>
              </div>
              <div mix={contact}>
                {data.location}
                <br />
                <a href={`mailto:${data.email}`} title={data.email}>
                  {data.email}
                </a>
                <br />
                <a href={withBase('/')}>{data.website}</a>
                <br />
                <a
                  href={`https://${data.github}`}
                  title={data.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {data.github}
                </a>
              </div>
            </div>
            <div mix={main}>
              <ResumeSection title="Key Skills">
                <ul mix={skills}>
                  {data.skills.map((group) => (
                    <li key={group.title}>
                      <p mix={subtitle}>{group.title}:</p>
                      <p>{group.skills.join(', ')}</p>
                    </li>
                  ))}
                </ul>
              </ResumeSection>
              <ResumeSection title="Work Experience">
                <ul mix={experience}>
                  {data.jobs.map((job) => (
                    <li key={job.title}>
                      <h3 innerHTML={unsafeHTML(inlineMarkdown(job.title))} />
                      {job.subDetails.map((subDetail) => (
                        <p
                          key={subDetail}
                          mix={subtitle}
                          innerHTML={unsafeHTML(inlineMarkdown(subDetail))}
                        />
                      ))}
                      <ul class="resume__job-details" mix={discList}>
                        {job.details.map((detail, index) => (
                          <JobDetail key={index} detail={detail} />
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              </ResumeSection>
              <ResumeSection title="Education">
                <ul mix={education}>
                  {data.education.map((school) => (
                    <li key={school.title}>
                      <h3>{school.title}</h3>
                      <ul mix={discList}>
                        {school.details.map((detail) => (
                          <li key={detail}>{detail}</li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              </ResumeSection>
            </div>
          </div>
        </div>
      </Shell>
    </Document>
  )
}

function ResumeSection(handle: Handle<{ title: string; children?: RemixNode }>) {
  return () => (
    <section mix={section}>
      <h2 mix={sectionTitle}>{handle.props.title}</h2>
      <div>{handle.props.children}</div>
    </section>
  )
}

function JobDetail(handle: Handle<{ detail: string | string[] }>) {
  return () => {
    let { detail } = handle.props
    if (Array.isArray(detail)) {
      return (
        <li mix={nestedLine}>
          <ul class="resume__job-details-nested" mix={nestedDetails}>
            {detail.map((line) => (
              <li key={line} innerHTML={unsafeHTML(inlineMarkdown(line))} />
            ))}
          </ul>
        </li>
      )
    }
    return (
      <li>
        <span innerHTML={unsafeHTML(inlineMarkdown(detail))} />
      </li>
    )
  }
}
