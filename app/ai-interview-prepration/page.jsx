
import Link from "next/link";
import {
    Brain,
    Trophy,
    Target,
    Lightbulb,
    CheckCircle2,
    ArrowRight,
    Code2,
    MessageSquare,
    BarChart3,
    Building2,
    Sparkles,
} from "lucide-react";

export const metadata = {
    title: "AI Interview Preparation & Mock Interview Practice | Levora",
    description:
        "Prepare for technical and behavioral interviews with Levora's AI-powered mock interview platform. Practice technical MCQs, STAR method questions, and get personalized feedback.",
    keywords: [
        "AI interview preparation",
        "AI mock interview",
        "technical interview practice",
        "behavioral interview questions",
        "STAR method interview practice",
        "interview preparation for freshers",
    ],
    alternates: {
        canonical: "/ai-interview-preparation",
    },
    openGraph: {
        title: "AI Interview Preparation & Mock Interview Practice | Levora",
        description:
            "Practice technical and behavioral interviews, receive AI-powered feedback, and improve your interview preparation with Levora.",
        url: "/ai-interview-preparation",
        type: "website",
    },
};

const technicalFeatures = [
    "AI-generated technical MCQ questions",
    "Domain and tech-stack based question generation",
    "Beginner, Intermediate, and Expert difficulty",
    "Choose 5, 10, 15, or 20 questions",
    "Multiple-choice answer practice",
    "Explanations for technical questions",
    "Performance score after assessment",
];

const behavioralFeatures = [
    "Practice behavioral interview scenarios",
    "Structure answers using the STAR method",
    "AI evaluation of written responses",
    "Situation, Task, Action, and Result framework",
    "Detailed feedback and evaluation scores",
    "Missing keyword analysis",
    "Personalized improvement suggestions",
];

const faqs = [
    {
        question: "What is AI interview preparation?",
        answer:
            "AI interview preparation uses artificial intelligence to generate practice questions and evaluate your responses. Levora provides technical MCQ practice and written behavioral interview assessments with AI-powered feedback.",
    },
    {
        question: "Can I practice both technical and behavioral interviews?",
        answer:
            "Yes. Levora provides two practice modes: Technical MCQ for testing technical knowledge and STAR Behavioral for practicing structured answers to workplace and interpersonal scenarios.",
    },
    {
        question: "What is the STAR method in behavioral interviews?",
        answer:
            "STAR stands for Situation, Task, Action, and Result. It is a framework for structuring behavioral interview answers by explaining the situation, your responsibility, the actions you took, and the outcome.",
    },
    {
        question: "Can I choose the difficulty level?",
        answer:
            "Yes. You can select Beginner, Intermediate, or Expert difficulty while configuring your mock interview assessment.",
    },
    {
        question: "Can I customize the number of questions?",
        answer:
            "Yes. You can choose between 5, 10, 15, or 20 questions for an assessment.",
    },
    {
        question: "Does Levora provide feedback after an assessment?",
        answer:
            "Yes. Technical assessments provide scores and question explanations. Behavioral assessments provide AI evaluation, feedback, evaluation scores, missing keywords, and improvement suggestions.",
    },
    {
        question: "Can freshers use Levora for interview preparation?",
        answer:
            "Yes. Freshers can use the technical and behavioral practice modes to test their knowledge, structure interview answers, and identify areas that need improvement.",
    },
];

export default function AIInterviewPreparationPage() {
    return (
        <main className="min-h-screen bg-background">
            {/* Hero Section */}
            <section className="relative overflow-hidden border-b">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-indigo-500/10" />

                <div className="relative mx-auto max-w-7xl px-6 py-24 md:py-32">
                    <div className="mx-auto max-w-4xl text-center">
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-sm font-semibold text-primary">
                            <Sparkles className="h-4 w-4" />
                            AI-Powered Interview Practice
                        </div>

                        <h1 className="text-4xl font-black tracking-tight md:text-6xl">
                            Prepare for Interviews with an{" "}
                            <span className="bg-gradient-to-r from-primary to-indigo-500 bg-clip-text text-transparent">
                                AI Mock Interview Platform
                            </span>
                        </h1>

                        <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-muted-foreground md:text-lg">
                            Practice technical interview questions, improve your behavioral
                            answers with the STAR method, and receive AI-powered feedback.
                            Build confidence through structured interview preparation with
                            Levora.
                        </p>

                        <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
                            <Link
                                href="/interviewprep/mock"
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-8 py-4 font-bold text-primary-foreground shadow-lg transition hover:opacity-90"
                            >
                                Start Mock Interview
                                <ArrowRight className="h-4 w-4" />
                            </Link>

                            <Link
                                href="#features"
                                className="inline-flex items-center justify-center rounded-xl border px-8 py-4 font-semibold transition hover:bg-muted"
                            >
                                Explore Features
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Introduction */}
            <section className="mx-auto max-w-7xl px-6 py-20">
                <div className="mx-auto max-w-3xl text-center">
                    <h2 className="text-3xl font-black tracking-tight md:text-4xl">
                        Improve Your Interview Preparation with AI
                    </h2>

                    <p className="mt-6 leading-8 text-muted-foreground">
                        Preparing for a job interview requires more than reading
                        questions and memorizing answers. You need to understand technical
                        concepts, communicate your experiences clearly, and identify your
                        weaknesses.
                    </p>

                    <p className="mt-4 leading-8 text-muted-foreground">
                        Levora brings technical and behavioral interview practice
                        together in one platform. Generate practice questions, attempt
                        assessments, review your performance, and use AI-powered feedback
                        to improve your preparation.
                    </p>
                </div>
            </section>

            {/* Main Features */}
            <section id="features" className="border-y bg-muted/20 py-20">
                <div className="mx-auto max-w-7xl px-6">
                    <div className="mx-auto mb-14 max-w-2xl text-center">
                        <h2 className="text-3xl font-black tracking-tight md:text-4xl">
                            Two Ways to Practice for Job Interviews
                        </h2>
                        <p className="mt-4 text-muted-foreground">
                            Prepare for technical assessments and behavioral interview
                            questions with dedicated practice modes.
                        </p>
                    </div>

                    <div className="grid gap-8 md:grid-cols-2">
                        <div className="rounded-3xl border bg-card p-8 shadow-sm">
                            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                                <Code2 className="h-7 w-7" />
                            </div>

                            <h3 className="text-2xl font-black">
                                Technical Interview Practice
                            </h3>

                            <p className="mt-4 leading-7 text-muted-foreground">
                                Test your technical knowledge with AI-generated multiple-choice
                                questions tailored to your domain and technology stack.
                            </p>

                            <ul className="mt-7 space-y-3">
                                {technicalFeatures.map((feature) => (
                                    <li key={feature} className="flex items-start gap-3 text-sm">
                                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                                        <span>{feature}</span>
                                    </li>
                                ))}
                            </ul>

                            <Link
                                href="/interviewprep/mock"
                                className="mt-8 inline-flex items-center gap-2 font-bold text-primary hover:underline"
                            >
                                Practice Technical Questions
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>

                        <div className="rounded-3xl border bg-card p-8 shadow-sm">
                            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-500">
                                <MessageSquare className="h-7 w-7" />
                            </div>

                            <h3 className="text-2xl font-black">
                                Behavioral Interview Practice
                            </h3>

                            <p className="mt-4 leading-7 text-muted-foreground">
                                Practice answering workplace and interpersonal scenarios
                                using the STAR framework and receive AI-powered evaluation
                                of your written responses.
                            </p>

                            <ul className="mt-7 space-y-3">
                                {behavioralFeatures.map((feature) => (
                                    <li key={feature} className="flex items-start gap-3 text-sm">
                                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-indigo-500" />
                                        <span>{feature}</span>
                                    </li>
                                ))}
                            </ul>

                            <Link
                                href="/interviewprep/mock"
                                className="mt-8 inline-flex items-center gap-2 font-bold text-indigo-500 hover:underline"
                            >
                                Practice Behavioral Questions
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Customization */}
            <section className="mx-auto max-w-7xl px-6 py-20">
                <div className="mx-auto mb-12 max-w-2xl text-center">
                    <h2 className="text-3xl font-black tracking-tight md:text-4xl">
                        Customize Your Mock Interview
                    </h2>
                    <p className="mt-4 text-muted-foreground">
                        Choose assessment settings based on your preparation goals.
                    </p>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                        {
                            icon: Target,
                            title: "Difficulty Levels",
                            description: "Beginner, Intermediate, and Expert.",
                        },
                        {
                            icon: Brain,
                            title: "Question Count",
                            description: "Choose 5, 10, 15, or 20 questions.",
                        },
                        {
                            icon: Building2,
                            title: "Company Styles",
                            description: "Startup, MNC Corporate, and Big Tech.",
                        },
                        {
                            icon: Lightbulb,
                            title: "Domain Detection",
                            description: "Questions tailored using your profile and skills.",
                        },
                    ].map((item) => (
                        <div
                            key={item.title}
                            className="rounded-2xl border bg-card p-6 text-center shadow-sm"
                        >
                            <item.icon className="mx-auto h-9 w-9 text-primary" />
                            <h3 className="mt-5 font-bold">{item.title}</h3>
                            <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                {item.description}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Assessment Results */}
            <section className="border-y bg-muted/20 py-20">
                <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 md:grid-cols-2">
                    <div>
                        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                            <BarChart3 className="h-7 w-7" />
                        </div>

                        <h2 className="text-3xl font-black tracking-tight md:text-4xl">
                            Track Your Interview Practice Progress
                        </h2>

                        <p className="mt-6 leading-8 text-muted-foreground">
                            Completing a mock interview is only one part of preparation.
                            Reviewing your results helps you understand what you know and
                            where you need more practice.
                        </p>

                        <p className="mt-4 leading-8 text-muted-foreground">
                            Levora saves your assessment results so you can revisit previous
                            attempts, review technical explanations, understand behavioral
                            evaluation scores, and work on improvement suggestions.
                        </p>
                    </div>

                    <div className="rounded-3xl border bg-card p-8 shadow-lg">
                        <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                <Trophy className="h-6 w-6" />
                            </div>
                            <div>
                                <h3 className="text-xl font-black">Assessment Review</h3>
                                <p className="text-sm text-muted-foreground">
                                    Review your completed practice sessions
                                </p>
                            </div>
                        </div>

                        <div className="mt-8 space-y-5">
                            {[
                                "Technical assessment scores",
                                "Correct answers and explanations",
                                "STAR behavioral evaluation",
                                "Missing keywords and feedback",
                                "Personalized improvement tips",
                                "Previous assessment history",
                            ].map((item) => (
                                <div key={item} className="flex items-center gap-3">
                                    <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
                                    <span className="text-sm font-medium">{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="mx-auto max-w-7xl px-6 py-20">
                <div className="mx-auto mb-14 max-w-2xl text-center">
                    <h2 className="text-3xl font-black tracking-tight md:text-4xl">
                        How AI Mock Interview Practice Works
                    </h2>
                    <p className="mt-4 text-muted-foreground">
                        Follow a simple process to start practicing.
                    </p>
                </div>

                <div className="grid gap-8 md:grid-cols-3">
                    {[
                        {
                            number: "01",
                            title: "Choose Your Interview Mode",
                            description:
                                "Select Technical MCQ or STAR Behavioral practice based on your preparation needs.",
                        },
                        {
                            number: "02",
                            title: "Configure Your Assessment",
                            description:
                                "Choose your difficulty level, question count, and preferred company style.",
                        },
                        {
                            number: "03",
                            title: "Practice and Review",
                            description:
                                "Answer questions, complete your assessment, and review scores and AI feedback.",
                        },
                    ].map((step) => (
                        <div
                            key={step.number}
                            className="rounded-2xl border bg-card p-8"
                        >
                            <span className="text-4xl font-black text-primary/30">
                                {step.number}
                            </span>
                            <h3 className="mt-5 text-xl font-bold">{step.title}</h3>
                            <p className="mt-3 leading-7 text-muted-foreground">
                                {step.description}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* FAQ */}
            <section className="border-t bg-muted/20 py-20">
                <div className="mx-auto max-w-4xl px-6">
                    <div className="mb-12 text-center">
                        <h2 className="text-3xl font-black tracking-tight md:text-4xl">
                            Frequently Asked Questions
                        </h2>
                        <p className="mt-4 text-muted-foreground">
                            Common questions about AI interview preparation and mock
                            interview practice.
                        </p>
                    </div>

                    <div className="space-y-4">
                        {faqs.map((faq) => (
                            <div
                                key={faq.question}
                                className="rounded-2xl border bg-card p-6"
                            >
                                <h3 className="text-lg font-bold">{faq.question}</h3>
                                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                                    {faq.answer}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Final CTA */}
            <section className="px-6 py-24">
                <div className="mx-auto max-w-4xl rounded-3xl bg-gradient-to-br from-primary to-indigo-600 px-8 py-16 text-center text-white shadow-2xl md:px-16">
                    <h2 className="text-3xl font-black tracking-tight md:text-4xl">
                        Start Preparing for Your Next Interview
                    </h2>

                    <p className="mx-auto mt-5 max-w-2xl leading-7 text-white/80">
                        Practice technical questions, improve your STAR-based answers,
                        and use detailed feedback to make your interview preparation
                        more structured.
                    </p>

                    <Link
                        href="/interviewprep/mock"
                        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-8 py-4 font-bold text-primary transition hover:bg-white/90"
                    >
                        Start Your Mock Interview
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
            </section>

            {/* Related Page */}
            <section className="border-t py-10">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 text-center sm:flex-row sm:text-left">
                    <p className="text-sm text-muted-foreground">
                        Also explore Levora's AI-powered resume creation tools.
                    </p>

                    <Link
                        href="/ai-resume-builder"
                        className="inline-flex items-center gap-2 font-semibold text-primary hover:underline"
                    >
                        Explore AI Resume Builder
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
            </section>
        </main>
    );
}
