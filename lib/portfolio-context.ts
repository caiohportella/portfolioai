import { client } from "@/sanity/lib/client";

type PortableTextBlock = {
  children?: Array<{ text?: string | null } | null> | null;
};

interface ProfileData {
  firstName?: string | null;
  lastName?: string | null;
  headline?: string | null;
  shortBio?: string | null;
  location?: string | null;
  email?: string | null;
  availability?: string | null;
  fullBio?: PortableTextBlock[] | null;
}

interface ExperienceData {
  company?: string | null;
  position?: string | null;
  employmentType?: string | null;
  location?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  current?: boolean | null;
  description?: PortableTextBlock[] | null;
  responsibilities?: string[] | null;
}

interface ProjectData {
  title?: string | null;
  tagline?: string | null;
  category?: string | null;
  liveUrl?: string | null;
  githubUrl?: string | null;
  technologies?: Array<string | null> | null;
}

interface SkillData {
  name?: string | null;
  category?: string | null;
  proficiency?: string | null;
}

interface EducationData {
  institution?: string | null;
  degree?: string | null;
  fieldOfStudy?: string | null;
  startDate?: string | null;
  endDate?: string | null;
}

interface CertificationData {
  name?: string | null;
  issuer?: string | null;
  issueDate?: string | null;
}

interface PortfolioContextData {
  profile: ProfileData | null;
  experience: ExperienceData[] | null;
  project: ProjectData[] | null;
  skill: SkillData[] | null;
  education: EducationData[] | null;
  certification: CertificationData[] | null;
}

const PORTFOLIO_CONTEXT_QUERY = `{
  "profile": *[_id=="singleton-profile"][0]{firstName,lastName,headline,shortBio,location,email,availability,fullBio},
  "experience": *[_type=="experience"]|order(startDate desc){company,position,employmentType,location,startDate,endDate,current,description,responsibilities},
  "project": *[_type=="project"]{title,tagline,category,liveUrl,githubUrl,"technologies":technologies[]->name},
  "skill": *[_type=="skill"]{name,category,proficiency},
  "education": *[_type=="education"]{institution,degree,fieldOfStudy,startDate,endDate},
  "certification": *[_type=="certification"]{name,issuer,issueDate}
}`;

const STATIC_PROJECTS_TEXT =
  "Kino: https://github.com/caiohportella/kino, film-tracking app, TypeScript monorepo. Estrato: https://github.com/caiohportella/estrato, Next.js+Supabase app, tests, money as bigint.";

function portableTextToText(blocks?: PortableTextBlock[] | null): string {
  if (!Array.isArray(blocks) || blocks.length === 0) return "";
  return blocks
    .map((b) =>
      Array.isArray(b?.children)
        ? b.children.map((c) => c?.text ?? "").join("")
        : "",
    )
    .filter(Boolean)
    .join("\n");
}

export async function getPortfolioContext(): Promise<string> {
  const data = await client.fetch<PortfolioContextData>(PORTFOLIO_CONTEXT_QUERY);
  const sections: string[] = [];

  if (data.profile) {
    const p = data.profile;
    const fullName = [p.firstName, p.lastName].filter(Boolean).join(" ");
    const fullBio = portableTextToText(p.fullBio);
    const lines = [
      "## Profile",
      fullName && `- Name: ${fullName}`,
      p.headline && `- Headline: ${p.headline}`,
      p.location && `- Location: ${p.location}`,
      p.email && `- Email: ${p.email}`,
      p.availability && `- Availability: ${p.availability}`,
      p.shortBio && `- Short Bio: ${p.shortBio}`,
      fullBio && `- Full Bio:\n${fullBio}`,
    ].filter(Boolean);

    if (lines.length > 1) {
      sections.push(lines.join("\n"));
    }
  }

  if (data.experience?.length) {
    const items = data.experience.map((exp) => {
      const period = [
        exp.startDate,
        exp.current ? "Present" : exp.endDate,
      ]
        .filter(Boolean)
        .join(" - ");
      const desc = portableTextToText(exp.description);
      const lines = [
        `### ${[exp.position, exp.company].filter(Boolean).join(" @ ") || "Experience"}`,
        exp.employmentType && `- Type: ${exp.employmentType}`,
        exp.location && `- Location: ${exp.location}`,
        period && `- Period: ${period}`,
        desc && `- Description:\n${desc}`,
        exp.responsibilities?.length
          ? `- Responsibilities:\n${exp.responsibilities.map((r) => `  - ${r}`).join("\n")}`
          : "",
      ].filter(Boolean);
      return lines.join("\n");
    });
    sections.push(`## Experience\n${items.join("\n\n")}`);
  }

  if (data.project?.length) {
    const items = data.project.map((proj) => {
      const techs = (proj.technologies ?? []).filter(Boolean).join(", ");
      const lines = [
        `### ${proj.title || "Project"}`,
        proj.tagline && `- Tagline: ${proj.tagline}`,
        proj.category && `- Category: ${proj.category}`,
        techs && `- Technologies: ${techs}`,
        proj.liveUrl && `- Live URL: ${proj.liveUrl}`,
        proj.githubUrl && `- GitHub URL: ${proj.githubUrl}`,
      ].filter(Boolean);
      return lines.join("\n");
    });
    sections.push(`## Projects\n${items.join("\n\n")}`);
  }

  if (data.skill?.length) {
    const items = data.skill
      .filter((s) => s.name)
      .map((s) => {
        const meta = [s.category, s.proficiency].filter(Boolean).join(", ");
        return meta ? `- ${s.name} (${meta})` : `- ${s.name}`;
      });
    if (items.length) {
      sections.push(`## Skills\n${items.join("\n")}`);
    }
  }

  if (data.education?.length) {
    const items = data.education.map((edu) => {
      const period = [edu.startDate, edu.endDate].filter(Boolean).join(" - ");
      const degreeLine = [edu.degree, edu.fieldOfStudy]
        .filter(Boolean)
        .join(" - ");
      const lines = [
        `### ${edu.institution || "Education"}`,
        degreeLine && `- Degree: ${degreeLine}`,
        period && `- Period: ${period}`,
      ].filter(Boolean);
      return lines.join("\n");
    });
    sections.push(`## Education\n${items.join("\n\n")}`);
  }

  if (data.certification?.length) {
    const items = data.certification
      .filter((c) => c.name)
      .map((c) => {
        const details = [c.issuer, c.issueDate].filter(Boolean).join(", ");
        return details ? `- ${c.name} (${details})` : `- ${c.name}`;
      });
    if (items.length) {
      sections.push(`## Certifications\n${items.join("\n")}`);
    }
  }

  sections.push(`## Additional Projects\n${STATIC_PROJECTS_TEXT}`);

  return sections.join("\n\n");
}
