import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";
import { GoogleGenAI } from "@google/genai";
// Initialize the GenAI client
const genAI = new GoogleGenAI({
  apiKey: import.meta.env.VITE_GEMINI_API_KEY,
});

// Initialize MCP client
const mcpClient = new Client({
  name: "example-client",
  version: "1.0.0",
});

// Helper function to safely extract tool result

async function generateWithRetry(request, maxRetries = 5) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await genAI.models.generateContent(request);
      return response;
    } catch (err) {
      if (err.status === "UNAVAILABLE" || err.code === 503) {
        const delay = 500 * Math.pow(2, i);
        console.warn(`Retry ${i + 1}: Gemini is overloaded. Retrying in ${delay}ms...`);
        await new Promise(res => setTimeout(res, delay));
      } else {
        throw err;
      }
    }
  }
  throw new Error("Gemini API failed after retries due to overload.");
}


function extractToolResult(toolResult) {
  try {
    if (!toolResult) {
      return "Tool result is null or undefined";
    }

    if (
      toolResult.content &&
      Array.isArray(toolResult.content) &&
      toolResult.content.length > 0
    ) {
      const firstContent = toolResult.content[0];

      if (firstContent && firstContent.text) {
        return firstContent.text;
      }

      if (firstContent && firstContent.content) {
        return firstContent.content;
      }

      if (firstContent && typeof firstContent === "object") {
        return JSON.stringify(firstContent, null, 2);
      }
    }

    if (toolResult.text) {
      return toolResult.text;
    }

    if (typeof toolResult === "string") {
      return toolResult;
    }

    return JSON.stringify(toolResult, null, 2);
  } catch (error) {
    console.error("Error extracting tool result:", error);
    return `Error processing tool result: ${error.message}`;
  }
}

// Clean schema function
function cleanSchema(schema) {
  if (!schema || typeof schema !== "object") {
    return schema;
  }

  const cleaned = JSON.parse(JSON.stringify(schema));

  const unsupportedProperties = [
    "const",
    "additionalProperties",
    "exclusiveMinimum",
    "exclusiveMaximum",
    "multipleOf",
    "patternProperties",
    "dependencies",
    "additionalItems",
    "definitions",
    "$schema",
    "$id",
    "$ref",
    "if",
    "then",
    "else",
    "allOf",
    "anyOf",
    "oneOf",
    "not",
    "contains",
    "propertyNames",
    "contentMediaType",
    "contentEncoding",
    "examples",
    "readOnly",
    "writeOnly",
    "$comment",
  ];

  function removeUnsupportedProperties(obj) {
    if (typeof obj !== "object" || obj === null) return;

    unsupportedProperties.forEach((prop) => delete obj[prop]);

    for (const key in obj) {
      if (
        obj.hasOwnProperty(key) &&
        typeof obj[key] === "object" &&
        obj[key] !== null
      ) {
        removeUnsupportedProperties(obj[key]);
      }
    }
  }

  removeUnsupportedProperties(cleaned);
  return cleaned;
}

// Validate and fix tool schema
function validateAndFixToolSchema(tool) {
  return {
    name: tool.name,
    description: tool.description,
    parameters: {
      type: "object",
      properties: Object.fromEntries(
        Object.entries(tool.inputSchema?.properties || {}).map(
          ([propName, propDef]) => [propName, cleanSchema(propDef)]
        )
      ),
      required: tool.inputSchema?.required || [],
    },
  };
}

class MCPService {
  constructor() {
    this.tools = [];
    this.chatHistory = [];
    // this.mcpClient = new Client({
    //   name: "github-client",
    //   version: "1.0.0",
    // });
  }

  async connect() {
    try {
      await mcpClient.connect(
        new SSEClientTransport(new URL("http://localhost:3008/sse"))
      );
      console.log("Connected to MCP server");

      const toolsResponse = await mcpClient.listTools();
      this.tools = toolsResponse.tools.map(validateAndFixToolSchema);

      return true;
    } catch (error) {
      console.error("Failed to connect to MCP server:", error);
      throw error;
    }
  }

  async processMessage(message) {
    try {
      this.chatHistory.push({
        role: "user",
        parts: [{ text: message, type: "text" }],
      });
      const response = await generateWithRetry({
        model: "gemini-2.0-flash",
        contents: this.chatHistory,
        config: {
          tools: [
            {
              functionDeclarations: this.tools,
            },
          ],
        },
      });
      console.log(response)
      const candidate = response?.candidates?.[0];
      const content = candidate?.content;
      const parts = content?.parts?.[0];

      if (!parts) {
        throw new Error("No response received");
      }

      const functionCall = parts.functionCall;
      const responseText = parts.text;

      if (functionCall) {
        // Handle tool call
        this.chatHistory.push({
          role: "model",
          parts: [{ text: `Calling tool ${functionCall.name}`, type: "text" }],
        });

        let toolResult;
        try {
          toolResult = await mcpClient.callTool({
            name: functionCall.name,
            arguments: functionCall.args,
          });
        } catch (toolError) {
          throw new Error(`Tool call failed: ${toolError.message}`);
        }

        const toolResultText = extractToolResult(toolResult);

        this.chatHistory.push({
          role: "user",
          parts: [{ text: "Tool result: " + toolResultText, type: "text" }],
        });

        // Process the tool result with another AI call
        return this.processMessage(toolResultText);
      }

      if (responseText) {
        this.chatHistory.push({
          role: "model",
          parts: [{ text: responseText, type: "text" }],
        });
        return responseText;
      }

      throw new Error("No response text received");
    } catch (error) {
      console.log(error)
      console.error("Error processing message:", error);
      throw error;
    }
  }

  clearHistory() {
    this.chatHistory = [];
  }
}

export const mcpService = new MCPService();
