// In src/api.js

/**
 * A function to call the generative AI API, based on the developer's sample.
 */
export const callAIApi = async ({ prompt, aiType, outputType, imageBase64 }) => {
  const apiKey = import.meta.env.VITE_API_KEY;
  const baseUrl = import.meta.env.VITE_LLM_API;

  if (!apiKey || !baseUrl) {
    throw new Error("API Key or URL is not configured in .env file.");
  }

  // --- LOGIC FROM DEVELOPER'S SAMPLE ---

  // 1. Parameters that ALWAYS go in the URL
  const queryParams = {
    api_key: apiKey,
    ai_type: aiType,
    output_type: outputType,
    prompt: prompt || "",
  };

  // 2. Data that ONLY goes in the BODY of a POST request
  const bodyData = {};

  if (imageBase64) {
    const base64Data = imageBase64.split(',')[1] || imageBase64;
    bodyData.image_base64 = base64Data;
  }
  
  // 3. Construct the full URL
  const url = new URL(`${baseUrl}/llm_header`);
  Object.entries(queryParams).forEach(([key, value]) => {
    url.searchParams.append(key, value);
  });
  
  // 4. Prepare fetch options
  const fetchOptions = {};

  // 5. If there is body data, switch method to POST
  if (Object.keys(bodyData).length > 0) {
    fetchOptions.method = 'POST';
    fetchOptions.headers = {
      'Content-Type': 'application/json'
    };
    fetchOptions.body = JSON.stringify(bodyData);
  } else {
    fetchOptions.method = 'GET';
  }

  // --- END OF DEVELOPER'S LOGIC ---

  try {
    const response = await fetch(url.toString(), fetchOptions);

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }

    const contentType = response.headers.get("Content-Type");
    const isTextGeneration = outputType === "text_only";

    if (isTextGeneration && !contentType?.includes("application/json")) {
      const textResult = await response.text();
      return { message: textResult };
    } else {
      const jsonResult = await response.json();
      return jsonResult;
    }

  } catch (error) {
    console.error("Failed to call AI API:", error);
    return { error: error.message };
  }
};