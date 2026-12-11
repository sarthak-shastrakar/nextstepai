
import Link from "next/link";

export const metadata = {
    title: "AI Resume Builder - Create ATS-Friendly Resumes | Levora",
    description:
        "Create professional, ATS-friendly resumes with Levora's AI Resume Builder. Improve your resume and prepare for your next career opportunity.",
    alternates: {
        canonical: "/ai-resume-builder",
    },
    openGraph: {
        title: "AI Resume Builder | Levora",
        description:
            "Build a professional, ATS-friendly resume with Levora.",
        url: "/ai-resume-builder",
        type: "website",
    },
};

export default function AIResumeBuilderPage() {
    return (
        <main className="min-h-screen">
            <section className="mx-auto max-w-5xl px-6 py-20 text-center">
                <p className="mb-4 font-medium text-primary">
                    Levora AI Career Coach
                </p>

                <h1 className="mb-6 text-4xl font-bold tracking-tight md:text-6xl">
                    Build a Professional Resume with AI
                </h1>

                <p className="mx-auto mb-8 max-w-2xl text-lg text-muted-foreground">
                    Create a professional resume with Levora. Organize your
                    experience, highlight your skills, and prepare for your
                    next career opportunity.
                </p>

                <Link
                    href="/register"
                    className="inline-flex rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground"
                >
                    Create Your Resume
                </Link>
            </section>

            <section className="mx-auto max-w-6xl px-6 py-16">
                <div className="mb-10 text-center">
                    <h2 className="mb-4 text-3xl font-bold">
                        Create a Resume That Highlights Your Strengths
                    </h2>

                    <p className="mx-auto max-w-2xl text-muted-foreground">
                        Your resume is an important part of your job search.
                        Levora helps you organize your professional information
                        and present your skills and experience clearly.
                    </p>
                </div>

                <div className="grid gap-6 md:grid-cols-3">
                    <div className="rounded-xl border p-6">
                        <h3 className="mb-3 text-xl font-semibold">
                            Professional Resume
                        </h3>
                        <p className="text-muted-foreground">
                            Create a well-structured resume that presents your
                            education, skills, and experience clearly.
                        </p>
                    </div>

                    <div className="rounded-xl border p-6">
                        <h3 className="mb-3 text-xl font-semibold">
                            Highlight Your Skills
                        </h3>
                        <p className="text-muted-foreground">
                            Organize your technical skills, projects, and
                            achievements to make your profile easier to understand.
                        </p>
                    </div>

                    <div className="rounded-xl border p-6">
                        <h3 className="mb-3 text-xl font-semibold">
                            Career Preparation
                        </h3>
                        <p className="text-muted-foreground">
                            Prepare for your career journey with resume creation
                            and other career tools available on Levora.
                        </p>
                    </div>
                </div>
            </section>


            <section className="mx-auto max-w-6xl px-6 py-16">
                <div className="mb-10 text-center">
                    <h2 className="mb-4 text-3xl font-bold">
                        An AI Resume Builder for Every Career Stage
                    </h2>

                    <p className="mx-auto max-w-2xl text-muted-foreground">
                        Whether you are starting your career or looking for
                        your next opportunity, create a resume that presents
                        your professional profile clearly.
                    </p>
                </div>

                <div className="grid gap-6 md:grid-cols-3">
                    <div className="rounded-xl border p-6">
                        <h3 className="mb-3 text-xl font-semibold">
                            Students
                        </h3>
                        <p className="text-muted-foreground">
                            Present your education, academic projects, skills,
                            and achievements in an organized resume.
                        </p>
                    </div>

                    <div className="rounded-xl border p-6">
                        <h3 className="mb-3 text-xl font-semibold">
                            Freshers
                        </h3>
                        <p className="text-muted-foreground">
                            Build your first professional resume and highlight
                            your skills, internships, and projects.
                        </p>
                    </div>

                    <div className="rounded-xl border p-6">
                        <h3 className="mb-3 text-xl font-semibold">
                            Working Professionals
                        </h3>
                        <p className="text-muted-foreground">
                            Organize your work experience, professional skills,
                            and career achievements.
                        </p>
                    </div>
                </div>
            </section>


            <section className="mx-auto max-w-6xl px-6 py-16">
                <div className="mb-10 text-center">
                    <h2 className="mb-4 text-3xl font-bold">
                        Powerful Features of Levora AI Resume Builder
                    </h2>

                    <p className="mx-auto max-w-2xl text-muted-foreground">
                        Create, customize, analyze, and export your resume
                        using the tools available in Levora.
                    </p>
                </div>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

                    <div className="rounded-xl border p-6">
                        <h3 className="mb-3 text-xl font-semibold">
                            Professional Resume Templates
                        </h3>
                        <p className="text-muted-foreground">
                            Choose from multiple resume templates, including
                            ATS Classic, Modern, Creative, and Professional designs.
                        </p>
                    </div>

                    <div className="rounded-xl border p-6">
                        <h3 className="mb-3 text-xl font-semibold">
                            AI Resume Summary Generator
                        </h3>
                        <p className="text-muted-foreground">
                            Generate a professional resume summary using
                            your skills and work experience.
                        </p>
                    </div>

                    <div className="rounded-xl border p-6">
                        <h3 className="mb-3 text-xl font-semibold">
                            ATS Resume Analysis
                        </h3>
                        <p className="text-muted-foreground">
                            Analyze your resume for a target job role and
                            get feedback on resume quality and role matching.
                        </p>
                    </div>

                    <div className="rounded-xl border p-6">
                        <h3 className="mb-3 text-xl font-semibold">
                            Skills Gap Analysis
                        </h3>
                        <p className="text-muted-foreground">
                            Identify suggested hard skills and soft skills
                            that may improve your profile for a target role.
                        </p>
                    </div>

                    <div className="rounded-xl border p-6">
                        <h3 className="mb-3 text-xl font-semibold">
                            Live Resume Preview
                        </h3>
                        <p className="text-muted-foreground">
                            Preview your resume while editing and see how
                            your information appears in the selected template.
                        </p>
                    </div>

                    <div className="rounded-xl border p-6">
                        <h3 className="mb-3 text-xl font-semibold">
                            Download Your Resume
                        </h3>
                        <p className="text-muted-foreground">
                            Export your completed resume in PDF, Word,
                            and plain text formats.
                        </p>
                    </div>

                </div>
            </section>


            <section className="mx-auto max-w-4xl px-6 py-16">
                <div className="mb-10 text-center">
                    <h2 className="mb-4 text-3xl font-bold">
                        Frequently Asked Questions About AI Resume Builder
                    </h2>
                    <p className="text-muted-foreground">
                        Find answers to common questions about creating and
                        improving your resume with Levora.
                    </p>
                </div>

                <div className="space-y-4">
                    <details className="rounded-xl border p-5">
                        <summary className="cursor-pointer font-semibold">
                            What is an AI Resume Builder?
                        </summary>
                        <p className="mt-3 text-muted-foreground">
                            An AI Resume Builder helps users create and improve
                            their resumes with AI-powered assistance. Levora
                            provides resume templates, AI summary generation,
                            and resume analysis tools.
                        </p>
                    </details>

                    <details className="rounded-xl border p-5">
                        <summary className="cursor-pointer font-semibold">
                            Can I create a resume as a fresher?
                        </summary>
                        <p className="mt-3 text-muted-foreground">
                            Yes. Students and freshers can organize their
                            education, skills, projects, and experience
                            using Levora's resume builder.
                        </p>
                    </details>

                    <details className="rounded-xl border p-5">
                        <summary className="cursor-pointer font-semibold">
                            Does Levora provide resume templates?
                        </summary>
                        <p className="mt-3 text-muted-foreground">
                            Yes. Levora offers multiple resume templates,
                            including ATS Classic, Modern, Creative,
                            and Professional designs.
                        </p>
                    </details>

                    <details className="rounded-xl border p-5">
                        <summary className="cursor-pointer font-semibold">
                            Can I analyze my resume for a job role?
                        </summary>
                        <p className="mt-3 text-muted-foreground">
                            Yes. Levora provides resume analysis for a target
                            job role, including role matching, resume quality
                            feedback, and skills gap suggestions.
                        </p>
                    </details>

                    <details className="rounded-xl border p-5">
                        <summary className="cursor-pointer font-semibold">
                            Which formats can I download my resume in?
                        </summary>
                        <p className="mt-3 text-muted-foreground">
                            You can export your resume in PDF, Word (DOCX),
                            and plain text formats.
                        </p>
                    </details>
                </div>
            </section>


            <section className="mx-auto max-w-5xl px-6 py-20 text-center">
                <h2 className="mb-5 text-3xl font-bold">
                    Ready to Build Your Professional Resume?
                </h2>

                <p className="mx-auto mb-8 max-w-2xl text-muted-foreground">
                    Explore Levora's resume templates, create your
                    professional summary, and analyze your resume
                    for your target career role.
                </p>

                <Link
                    href="/register"
                    className="inline-flex rounded-lg bg-primary px-8 py-3 font-medium text-primary-foreground"
                >
                    Get Started with Levora
                </Link>
            </section>

        </main>
    );
}
