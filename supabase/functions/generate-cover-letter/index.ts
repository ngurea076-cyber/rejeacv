import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { firstName, lastName, title, company, jobDescription, experience } =
      await req.json();

    if (!firstName || !lastName || !title || !company) {
      return new Response(
        JSON.stringify({
          error: "First name, last name, job title, and company are required.",
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const systemPrompt = `You are an expert cover letter writer specializing in creating compelling, tailored cover letters. Your goal is to create a professional cover letter that highlights the candidate's qualifications and interest in the specific role and company.

The cover letter should:
1. Follow standard business letter format
2. Be tailored to the specific job and company
3. Highlight relevant skills and experiences
4. Show genuine interest in the position
5. Align with the Kenyan and East African job market
6. Be 3-4 paragraphs long
7. Use professional language

Return ONLY the cover letter text, without any extra formatting or explanations.`;

    const experienceText =
      experience && experience.length > 0
        ? experience
            .map(
              (exp) =>
                `${exp.title} at ${exp.company} (${exp.startDate} - ${exp.endDate})`,
            )
            .join("\n")
        : "No previous work experience listed";

    const userPrompt = `Create a cover letter for:
Name: ${firstName} ${lastName}
Job Title: ${title}
Company: ${company}
Job Description: ${jobDescription || "Not provided"}
Experience:
${experienceText}`;

    const response = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
        }),
      },
    );

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({
            error: "Rate limit exceeded. Please try again in a moment.",
          }),
          {
            status: 429,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          },
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({
            error: "AI credits depleted. Please add credits in Settings.",
          }),
          {
            status: 402,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          },
        );
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      throw new Error("Cover letter generation failed");
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    return new Response(JSON.stringify({ coverLetter: content.trim() }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-cover-letter error:", e);
    return new Response(
      JSON.stringify({
        error: e instanceof Error ? e.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
