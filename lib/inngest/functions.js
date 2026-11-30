import { inngest } from "./client";
import dbConnect from "../mongoose";
import IndustryInsight from "@/models/IndustryInsight";
import { runAI } from "@/lib/ai-service";

export const generateIndustryInsights = inngest.createFunction(
  { name: "Generate Industry Insights", id: "generate-industry-insights" },
  { cron: "0 0 1 1,7 *" }, // Every 6 months: Jan 1 and Jul 1 at midnight
  async ({ step }) => {
    const insightDocs = await step.run("Fetch insight records", async () => {
      await dbConnect();
      return await IndustryInsight.find(
        {},
        { _id: 1, userId: 1, industry: 1, subIndustry: 1 }
      ).lean();
    });

    for (const doc of insightDocs) {
      const prompt = `Analyze the current state of the ${doc.industry} industry (${doc.subIndustry || "General"}) in India and provide insights in ONLY the following JSON format without any additional notes or explanations:
{
  "salaryRanges": [
    { "role": "string", "min": number, "max": number, "median": number }
  ],
  "growthRate": number,
  "demandLevel": "HIGH" | "MEDIUM" | "LOW",
  "topSkills": ["skill1", "skill2", "skill3", "skill4", "skill5"],
  "marketOutlook": "POSITIVE" | "NEUTRAL" | "NEGATIVE",
  "keyTrends": ["trend1", "trend2", "trend3", "trend4", "trend5"],
  "topJobTitles": ["title1", "title2", "title3", "title4", "title5"]
}

IMPORTANT: Return ONLY the JSON. No additional text, notes, or markdown formatting.
All salaries must be in INR annual numbers. Include 5 common roles, 5 skills, and 5 trends.`;

      try {
        const insights = await step.run(`Generate AI for ${doc._id}`, async () => {
          return await runAI(prompt, doc.industry, {
            maxTokens: 2048,
            retryCount: 2,
            isText: false,
            system:
              "You are a professional career analyst for the Indian job market. Output JSON ONLY.",
          });
        });

        await step.run(`Update insight ${doc._id}`, async () => {
          await dbConnect();
          await IndustryInsight.findByIdAndUpdate(doc._id, {
            $set: {
              ...(insights.marketOutlook && { marketOutlook: insights.marketOutlook }),
              ...(typeof insights.growthRate === "number" && { growthRate: insights.growthRate }),
              ...(insights.demandLevel && { demandLevel: insights.demandLevel }),
              ...(Array.isArray(insights.salaryRanges) && { salaryRanges: insights.salaryRanges }),
              ...(Array.isArray(insights.topSkills) && { topSkills: insights.topSkills }),
              ...(Array.isArray(insights.keyTrends) && { keyTrends: insights.keyTrends }),
              ...(Array.isArray(insights.topJobTitles) && { topJobTitles: insights.topJobTitles }),
              lastGeneratedAt: new Date(),
              nextUpdate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
            },
          });
        });
      } catch (error) {
        console.error(`Error processing insight ${doc._id} (${doc.industry}):`, error.message);
        continue;
      }
    }
  }
);
