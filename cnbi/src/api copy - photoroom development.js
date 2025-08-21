export const callAIApi = async ({ prompt, aiType, outputType, imageBase64, operationType, maskBase64, requestType }) => {
    const apiKey = import.meta.env.VITE_API_KEY;
    const baseUrl = import.meta.env.VITE_LLM_API;

    if (!apiKey || !baseUrl) {
        throw new Error("API Key or URL is not configured in .env file.");
    }

    const queryParams = {
        api_key: apiKey,
        ai_type: aiType,
        output_type: outputType,
        prompt: prompt || " ",
        operation_type: operationType || "generate",
        // This correctly uses the value from App.jsx, with 'text2text' as a fallback.
        requestType: requestType || "text2text" 
    };

    const bodyData = {};

    if (imageBase64) {
        const base64Data = imageBase64.split(',')[1] || imageBase64;
        bodyData.image_base64 = base64Data;
    }

    if (maskBase64) {
        const maskData = maskBase64.split(',')[1] || maskBase64;
        bodyData.mask_base64 = maskData;
    }
    
    const url = new URL(baseUrl);
    Object.entries(queryParams).forEach(([key, value]) => {
        url.searchParams.append(key, value);
    });
    
    const fetchOptions = {};

    if (Object.keys(bodyData).length > 0) {
        fetchOptions.method = 'POST';
        fetchOptions.headers = { 'Content-Type': 'application/json' };
        fetchOptions.body = JSON.stringify(bodyData);
    } else {
        fetchOptions.method = 'GET';
    }

    try {
        console.log(`Sending API request to: ${url.toString()}`, fetchOptions);
        const response = await fetch(url.toString(), fetchOptions);

        if (!response.ok) {
            const errorText = await response.text();
            console.error("API Error Response:", errorText);
            throw new Error(`API error: ${response.status} ${response.statusText}`);
        }

        const contentType = response.headers.get("Content-Type");

        // --- START of change ---
        // Simplify the logic. If it's JSON, parse it and return the whole object.
        // Let the component that called the API decide what to do with the data.
        if (contentType?.includes("application/json")) {
            return await response.json();
        } else {
            // Handle streaming text as before
            const textResult = await response.text();
            return { message: textResult };
        }
        // --- END of change ---

    } catch (error) {
        console.error("Failed to call AI API:", error);
        return { error: error.message };
    }
};