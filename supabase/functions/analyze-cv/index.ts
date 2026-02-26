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
    const { cvText, jobDescription } = await req.json();

    if (!cvText || !jobDescription) {
      return new Response(
        JSON.stringify({ error: "Both CV text and job description are required." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const systemPrompt = `You are an expert ATS (Applicant Tracking System) analyzer and career coach specializing in the Kenyan and East African job market.

Analyze the provided CV against the job description and return a JSON object with this exact structure:
{
  "overallScore": <number 0-100>,
  "sections": {
    "keywordMatch": { "score": <0-100>, "feedback": "<string>", "matchedKeywords": ["<string>"], "missingKeywords": ["<string>"] },
    "formatting": { "score": <0-100>, "feedback": "<string>", "issues": ["<string>"] },
    "experience": { "score": <0-100>, "feedback": "<string>", "suggestions": ["<string>"] },
    "skills": { "score": <0-100>, "feedback": "<string>", "suggestions": ["<string>"] },
    "education": { "score": <0-100>, "feedback": "<string>" },
    "summary": { "score": <0-100>, "feedback": "<string>", "suggestedSummary": "<string>" }
  },
  "topRecommendations": ["<string>", "<string>", "<string>"],
  "strengths": ["<string>", "<string>"],
  "improvementAreas": ["<string>", "<string>"]
}

Be specific, actionable, and encouraging. Reference Kenyan market trends where relevant. Return ONLY valid JSON, no markdown.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: `## CV Content:\n${cvText}\n\n## Job Description:\n${jobDescription}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits depleted. Please add credits in Settings." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      throw new Error("AI analysis failed");
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    // Parse the JSON from the AI response
    let analysis;
    try {
      // Try to extract JSON from potential markdown code blocks
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, content];
      analysis = JSON.parse(jsonMatch[1].trim());
    } catch {
      console.error("Failed to parse AI response:", content);
      throw new Error("Failed to parse analysis results");
    }

    return new Response(JSON.stringify(analysis), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("analyze-cv error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
