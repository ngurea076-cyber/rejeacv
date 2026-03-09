import { supabase } from "@/integrations/supabase/client";

export async function generateSummary(
  firstName: string,
  lastName: string,
  title: string,
  experience: any[],
): Promise<string> {
  try {
    // Validate and trim all parameters
    const trimmedFirstName = (firstName || "").trim();
    const trimmedLastName = (lastName || "").trim();
    const trimmedTitle = (title || "").trim();

    console.log(`🔍 Raw inputs: firstName="${firstName}" | lastName="${lastName}" | title="${title}"`);
    console.log(`✂️ Trimmed: firstName="${trimmedFirstName}" | lastName="${trimmedLastName}" | title="${trimmedTitle}"`);

    if (!trimmedFirstName) {
      throw new Error("First name is required.");
    }
    if (!trimmedLastName) {
      throw new Error("Last name is required.");
    }
    if (!trimmedTitle) {
      throw new Error("Job title is required.");
    }

    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const requestBody = {
      firstName: trimmedFirstName,
      lastName: trimmedLastName,
      title: trimmedTitle,
      experience: experience || [],
    };

    const jsonBody = JSON.stringify(requestBody);
    console.log(`📤 JSON body: ${jsonBody}`);
    console.log(`📤 Sending to backend: firstName="${trimmedFirstName}" | lastName="${trimmedLastName}" | title="${trimmedTitle}" | experiences=${(experience || []).length}`);
    
    const response = await fetch(
      `${supabaseUrl}/functions/v1/generate-summary`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: jsonBody,
      }
    );

    let data;
    try {
      data = await response.json();
    } catch {
      data = { error: "Invalid JSON response from backend" };
    }

    console.log(`📥 Backend response: status=${response.status} | ok=${response.ok} | error="${data?.error}" | hasSummary=${!!data?.summary}`);

    if (!response.ok) {
      throw new Error(
        data?.error || `Backend error: ${response.status}`
      );
    }

    if (!data?.summary) {
      throw new Error("No summary returned from backend");
    }

    return data.summary;
  } catch (error: any) {
    console.error("❌ Error generating summary:", error?.message || error);
    throw error;
  }
}

export async function generateJobDescription(
  title: string,
  company: string,
  existingText?: string,
): Promise<string> {
  try {
    const trimmedTitle = (title || "").trim();
    const trimmedCompany = (company || "").trim();

    if (!trimmedTitle || !trimmedCompany) {
      throw new Error("Job title and company name are required.");
    }

    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const requestBody = {
      title: trimmedTitle,
      company: trimmedCompany,
      existingText: (existingText || "").trim() || undefined,
    };

    console.log(`📤 Sending to backend: title="${trimmedTitle}" | company="${trimmedCompany}"`);

    const response = await fetch(
      `${supabaseUrl}/functions/v1/generate-job-description`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      }
    );

    let data;
    try {
      data = await response.json();
    } catch {
      data = { error: "Invalid JSON response from backend" };
    }

    console.log(`📥 Backend response: status=${response.status} | ok=${response.ok} | error="${data?.error}"`);

    if (!response.ok) {
      throw new Error(data?.error || `Backend error: ${response.status}`);
    }

    return data?.description || "";
  } catch (error) {
    console.error("❌ Error generating job description:", error?.message || error);
    throw error;
  }
}

export async function generateSkills(
  title: string,
  experience?: any[],
): Promise<string[]> {
  try {
    const trimmedTitle = (title || "").trim();

    if (!trimmedTitle) {
      throw new Error("Job title is required.");
    }

    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const requestBody = {
      title: trimmedTitle,
      experience: experience || [],
    };

    console.log(`📤 Sending to backend: title="${trimmedTitle}" | experiences=${(experience || []).length}`);

    const response = await fetch(
      `${supabaseUrl}/functions/v1/generate-skills`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      }
    );

    let data;
    try {
      data = await response.json();
    } catch {
      data = { error: "Invalid JSON response from backend" };
    }

    console.log(`📥 Backend response: status=${response.status} | ok=${response.ok} | error="${data?.error}" | skillsCount=${data?.skills?.length || 0}`);

    if (!response.ok) {
      throw new Error(data?.error || `Backend error: ${response.status}`);
    }

    return data?.skills || [];
  } catch (error) {
    console.error("❌ Error generating skills:", error?.message || error);
    throw error;
  }
}

export async function generateAchievement(
  degree: string,
  school: string,
  existingText?: string,
): Promise<string> {
  try {
    const trimmedDegree = (degree || "").trim();
    const trimmedSchool = (school || "").trim();

    if (!trimmedDegree || !trimmedSchool) {
      throw new Error("Degree and school name are required.");
    }

    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const requestBody = {
      degree: trimmedDegree,
      school: trimmedSchool,
      existingText: (existingText || "").trim() || undefined,
    };

    console.log(`📤 Sending to backend: degree="${trimmedDegree}" | school="${trimmedSchool}"`);

    const response = await fetch(
      `${supabaseUrl}/functions/v1/generate-achievement`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      }
    );

    let data;
    try {
      data = await response.json();
    } catch {
      data = { error: "Invalid JSON response from backend" };
    }

    console.log(`📥 Backend response: status=${response.status} | ok=${response.ok} | error="${data?.error}"`);

    if (!response.ok) {
      throw new Error(data?.error || `Backend error: ${response.status}`);
    }

    return data?.achievements || "";
  } catch (error) {
    console.error("❌ Error generating achievements:", error?.message || error);
    throw error;
  }
}

export async function generateCoverLetter(
  firstName: string,
  lastName: string,
  title: string,
  company: string,
  jobDescription?: string,
  experience?: any[],
): Promise<any> {
  try {
    const { data, error } = await supabase.functions.invoke(
      "generate-cover-letter",
      {
        body: {
          firstName,
          lastName,
          title,
          company,
          jobDescription,
          experience,
        },
      },
    );

    if (error) throw error;
    return data || {};
  } catch (error) {
    console.error("Error generating cover letter:", error);
    throw error;
  }
}
