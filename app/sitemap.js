
export default function sitemap() {
    return [
        {
            url: "https://levoraa.vercel.app/",
            lastModified: new Date(),
            changeFrequency: "monthly",
            priority: 1,
        },
        {
            url: "https://levoraa.vercel.app/ai-resume-builder",
            lastModified: new Date(),
            changeFrequency: "monthly",
            priority: 0.8,
        },
        {
            url: "https://levoraa.vercel.app/ai-interview-preparation",
            lastModified: new Date(),
            changeFrequency: "monthly",
            priority: 0.8,
        },
    ];
}
