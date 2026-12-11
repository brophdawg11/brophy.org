import type { Handle, RemixNode } from 'remix/component'
import { unsafeHTML } from 'remix/component'

import { inlineMarkdown, resumeData } from '../resume.ts'
import { withBase } from '../site-base.ts'
import { Document } from './document.tsx'
import { Shell } from './shell.tsx'

export function ResumePage() {
  let data = resumeData

  return () => (
    <Document
      title="Matt Brophy's Resume"
      description="Matt Brophy's Resume"
      canonicalPath="/resume/"
    >
      <Shell>
        <div class="content-centered">
          <div class="resume">
            <div class="resume__header">
              <div class="resume__headshot">
                <img class="resume__headshot-img" src={withBase(data.headshot)} alt={data.name} />
              </div>
              <div class="resume__info">
                <h1 class="resume__name">{data.name}</h1>
                <h2 class="resume__title">{data.title}</h2>
              </div>
              <div class="resume__contact">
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
            <div class="resume__main">
              <ResumeSection title="Key Skills">
                <ul class="resume__skills">
                  {data.skills.map((group) => (
                    <li key={group.title}>
                      <p class="resume__subtitle">{group.title}:</p>
                      <p>{group.skills.join(', ')}</p>
                    </li>
                  ))}
                </ul>
              </ResumeSection>
              <ResumeSection title="Work Experience">
                <ul class="resume__experience">
                  {data.jobs.map((job) => (
                    <li key={job.title}>
                      <h3 innerHTML={unsafeHTML(inlineMarkdown(job.title))} />
                      {job.subDetails.map((subDetail) => (
                        <p
                          key={subDetail}
                          class="resume__subtitle"
                          innerHTML={unsafeHTML(inlineMarkdown(subDetail))}
                        />
                      ))}
                      <ul class="resume__job-details">
                        {job.details.map((detail, index) => (
                          <JobDetail key={index} detail={detail} />
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              </ResumeSection>
              <ResumeSection title="Education">
                <ul class="resume__education">
                  {data.education.map((school) => (
                    <li key={school.title}>
                      <h3>{school.title}</h3>
                      <ul class="resume__education-list">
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
    <section class="resume-section">
      <h2 class="resume-section__title">{handle.props.title}</h2>
      <div class="resume-section__content">{handle.props.children}</div>
    </section>
  )
}

function JobDetail(handle: Handle<{ detail: string | string[] }>) {
  return () => {
    let { detail } = handle.props
    if (Array.isArray(detail)) {
      return (
        <li class="resume__job-details-line is-nested">
          <ul class="resume__job-details-nested">
            {detail.map((line) => (
              <li
                key={line}
                class="resume__job-details-line-nested"
                innerHTML={unsafeHTML(inlineMarkdown(line))}
              />
            ))}
          </ul>
        </li>
      )
    }
    return (
      <li class="resume__job-details-line">
        <span innerHTML={unsafeHTML(inlineMarkdown(detail))} />
      </li>
    )
  }
}
