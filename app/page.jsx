
import HomeClient from "./HomeClient";

export const metadata = {
    title: "Levora – AI Career Coach, Resume Builder & Interview Prep",
    description:
        "Build professional resumes, prepare for AI mock interviews, generate cover letters, and explore industry insights with Levora's AI-powered career platform.",

    alternates: {
        canonical: "/",
    },

    openGraph: {
        title: "Levora – AI Career Coach & Resume Builder",
        description:
            "Build professional resumes, practice AI mock interviews, and explore career insights with Levora.",
        url: "/",
        type: "website",
    },
};

export default function Home() {
    return <HomeClient />;
}
