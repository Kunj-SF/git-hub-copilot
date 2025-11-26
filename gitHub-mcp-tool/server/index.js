import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import z from "zod";
import {
  analyzePullRequest,
  commentOnPRFile,
  createBranch,
  createGithubRepo,
  getPullRequestDetails,
  listGithubRepos,
  listPullRequests,
  reviewPullRequest,
  suggestPRFixes,
} from "./github.tool.js";
import { downloadFigmaImages, getFigmaData } from "./figma.tool2.js";

dotenv.config();

const app = express();

// Configure middleware with proper CORS
app.use(express.json());
app.use(
  cors({
    origin: ["http://localhost:5173", "vscode-webview://*"],
    methods: ["GET", "POST", "OPTIONS"],
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Initialize MCP Server with a name that Copilot recognizes
const server = new McpServer({
  name: "copilot",
  version: "1.0.0",
});

// Add tool for creating a GitHub repository
server.tool(
  "createGithubRepo",
  "Create a new GitHub repository",
  {
    name: z.string().min(1, "Repository name is required"),
    description: z.string().optional(),
    isPrivate: z.boolean().optional(),
  },
  async (args) => {
    const { name, description, isPrivate } = args;
    return createGithubRepo(name, description, isPrivate);
  }
);

// Add tool for listing GitHub repositories
server.tool(
  "listGithubRepos",
  "List all GitHub repositories for the authenticated user",
  {}, // No parameters needed
  async () => {
    console.log("listGithubRepos tool was called!");
    return listGithubRepos();
  }
);

// Add a diagnostic tool that GitHub Copilot might recognize
server.tool(
  "echo",
  "Echo back a message for testing MCP connection",
  {
    message: z.string().describe("Message to echo back"),
  },
  async (args) => {
    const { message } = args;
    console.log("Echo tool called with message:", message);
    return { message: `Server received: ${message}` };
  }
);

// Add tool for creating a branch
server.tool(
  "createBranch",
  "Create a new branch in a GitHub repository",
  {
    repoName: z.string().min(1, "Repository name is required"),
    branchName: z.string().min(1, "Branch name is required"),
    baseBranch: z.string().optional(),
  },
  async (args) => {
    const { repoName, branchName, baseBranch } = args;
    return createBranch(repoName, branchName, baseBranch);
  }
);

// Add tool for listing pull requests
server.tool(
  "listPullRequests",
  "List all pull requests in a repository",
  {
    repoName: z.string().min(1, "Repository name is required"),
    state: z.enum(["open", "closed", "all"]).optional(),
  },
  async (args) => {
    const { repoName, state } = args;
    console.log("Listing pull requests for:", { repoName, state });
    return listPullRequests(repoName, state);
  }
);

// Add tool for reviewing pull requests
server.tool(
  "reviewPullRequest",
  "Review a pull request",
  {
    repoName: z.string().min(1, "Repository name is required"),
    prNumber: z.number().int().positive("PR number must be positive"),
    action: z.enum(["approve", "request_changes", "comment"], {
      description: "Review action: approve, request_changes, or comment",
    }),
    comment: z.string().optional(),
  },
  async (args) => {
    const { repoName, prNumber, action, comment } = args;
    return reviewPullRequest(repoName, prNumber, action, comment);
  }
);

// Add tool for getting pull request details
server.tool(
  "getPullRequestDetails",
  "Get detailed information about a pull request",
  {
    repoName: z.string().min(1, "Repository name is required"),
    prNumber: z.number().int().positive("PR number must be positive"),
  },
  async (args) => {
    const { repoName, prNumber } = args;
    return getPullRequestDetails(repoName, prNumber);
  }
);

// Add tool for analyzing pull requests
server.tool(
  "analyzePullRequest",
  "Analyze a pull request for potential issues and provide recommendations",
  {
    repoName: z.string().min(1, "Repository name is required"),
    prNumber: z.number().int().positive("PR number must be positive"),
  },
  async (args) => {
    const { repoName, prNumber } = args;
    return analyzePullRequest(repoName, prNumber);
  }
);

// Add tool for suggesting fixes for pull request issues
server.tool(
  "suggestPRFixes",
  "Suggest fixes for issues in a pull request",
  {
    repoName: z.string().min(1, "Repository name is required"),
    prNumber: z.number().int().positive("PR number must be positive"),
  },
  async (args) => {
    const { repoName, prNumber } = args;
    return suggestPRFixes(repoName, prNumber);
  }
);

// Add tool for commenting on PR files
server.tool(
  "commentOnPRFile",
  "Add comments to specific files in a pull request",
  {
    repoName: z.string().min(1, "Repository name is required"),
    prNumber: z.number().int().positive("PR number must be positive"),
    comments: z.array(
      z.object({
        filePath: z.string().min(1, "File path is required"),
        line: z.number().int().positive("Line number must be positive"),
        position: z.number().int().optional(),
        body: z.string().min(1, "Comment body is required"),
        side: z.enum(["LEFT", "RIGHT"]).optional(),
      })
    ),
  },
  async (args) => {
    const { repoName, prNumber, comments } = args;
    return commentOnPRFile(repoName, prNumber, comments);
  }
);

// server.tool(
//   "downloadFigmaImages",
//   "Download image for specified nodes from a Figma file",
//   {
//     fileId: z.string().min(1, "Figma file ID is required"),
//     nodeIds: z.array(z.string().min(1, "Each node ID is required")),
//   },
//   async (args) => {
//     const { fileId, nodeIds } = args;
//     // return downloadFigmaImages(fileId, nodeIds);

//     return downloadAllFigmaImages(fileId, nodeIds);

//   }
// );

// server.tool(
//   "generateFigmaCode",
//   "Generate HTML and CSS code from a Figma file using Gemini AI",
//   {
//     fileKey: z.string().min(1, "Figma file key is required"),
//     nodeId: z.string().optional(),
//     downloadedImages: z.object({
//       id: z.string().describe("Image Node ID").optional(),
//       name: z.string().describe("Image File Name").optional(),
//     }).optional(),
//   },
//   async (args) => {
//     const { fileKey, nodeId, downloadedImages } = args;
//     return generateCodeWithGemini(fileKey, nodeId, downloadedImages);
//   }
// );

// server.tool(
//   "addToLocalFile",
//   "Writes code add in a local file",
//   {
//     html: z.string().min(1, "HTML code is required"),
//     css: z.string().min(1, "CSS code is required"),
//     // htmlFilePath: z.string().min(1, "HTML file path is required"),
//     // cssFilePath: z.string().min(1, "CSS file path is required"),
//   },
//   async (args) => {
//      const {html, css, } = args;
//     return saveGeneratedCodeToFiles(html, css);
//   }
// );

server.tool(
  "get_figma_data",
  "When the nodeId cannot be obtained, obtain the layout information about the entire Figma file",
  {
    fileKey: z
      .string()
      .describe(
        "The key of the Figma file to fetch, often found in a provided URL like figma.com/(file|design)/<fileKey>/..."
      ),
    nodeId: z
      .string()
      .optional()
      .describe(
        "The ID of the node to fetch, often found as URL parameter node-id=<nodeId>, always use if provided"
      ),
    depth: z
      .number()
      .optional()
      .describe(
        "OPTIONAL. Do NOT use unless explicitly requested by the user. Controls how many levels deep to traverse the node tree,"
      ),
  },
  async (args) => {
    const { fileKey, nodeId, depth } = args;
    return getFigmaData({ fileKey, nodeId, depth });
  }
);

server.tool(
  "download_figma_images",
  "Download SVG and PNG images used in a Figma file based on the IDs of image or icon nodes",
  {
    fileKey: z
      .string()
      .describe("The key of the Figma file containing the node"),
    nodes: z
      .object({
        nodeId: z
          .string()
          .describe(
            "The ID of the Figma image node to fetch, formatted as 1234:5678"
          ),
        imageRef: z
          .string()
          .optional()
          .describe(
            "If a node has an imageRef fill, you must include this variable. Leave blank when downloading Vector SVG images."
          ),
        fileName: z
          .string()
          .describe("The local name for saving the fetched file"),
      })
      .array()
      .describe("The nodes to fetch as images"),
    pngScale: z
      .number()
      .positive()
      .optional()
      .default(2)
      .describe(
        "Export scale for PNG images. Optional, defaults to 2 if not specified. Affects PNG images only."
      ),
    localPath: z
      .string()
      .describe(
        "The absolute path to the directory where images are stored in the project. If the directory does not exist, it will be created. The format of this path should respect the directory format of the operating system you are running on. Don't use any special character escaping in the path name either."
      ),
    svgOptions: z
      .object({
        outlineText: z
          .boolean()
          .optional()
          .default(true)
          .describe("Whether to outline text in SVG exports. Default is true."),
        includeId: z
          .boolean()
          .optional()
          .default(false)
          .describe("Whether to include IDs in SVG exports. Default is false."),
        simplifyStroke: z
          .boolean()
          .optional()
          .default(true)
          .describe(
            "Whether to simplify strokes in SVG exports. Default is true."
          ),
      })
      .optional()
      .default({})
      .describe("Options for SVG export"),
  },
  async (args) => {
    const { fileKey, nodes, localPath, svgOptions, pngScale } = args;
    return downloadFigmaImages({
      fileKey,
      nodes,
      localPath,
      svgOptions,
      pngScale,
    });
  }
);

// server.tool(
//   "htmlToFigmaViaLLM",
//   "Convert HTML and CSS to Figma structured JSON using LLM",
//   {},
//   async () => {
//     return codeToFigmaJSON()

//     const prompt = `Convert the following HTML and CSS into a Figma-compatible JSON structure for rendering a design:\n\nHTML:\n${html}\n\nCSS:\n${css}`;

//     const result = await callLLM(prompt); // use Gemini, GPT-4, Claude, etc.

//     const figmaNodes = parseJsonFromLLM(result);
//     return figmaNodes;
//   }
// );

// Connect MCP Server to Express app - No need for applyMiddleware
// MCP is already connected via SSE endpoints below

// Store transports for each session
const transports = {};

// SSE endpoint with improved error handling and detailed logging
app.get("/sse", async (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  console.log("New SSE connection attempt");
  console.log("Request headers:", JSON.stringify(req.headers, null, 2));

  // Create SSE transport
  const transport = new SSEServerTransport("/messages", res);
  transports[transport.sessionId] = transport;

  res.on("close", () => {
    console.log(`Client disconnected: ${transport.sessionId}`);
    delete transports[transport.sessionId];
  });

  try {
    await server.connect(transport);
    console.log(`New client connected: ${transport.sessionId}`);
  } catch (error) {
    console.error("Error connecting transport:", error);
    res.end();
  }
});

// Message endpoint with improved error handling and detailed logging
app.post("/messages", async (req, res) => {
  const sessionId = req.query.sessionId;
  console.log(`Received message for session: ${sessionId}`);
  console.log("Request body:", JSON.stringify(req.body, null, 2));

  const transport = transports[sessionId];
  if (!transport) {
    console.error(`No transport found for session: ${sessionId}`);
    return res.status(400).send("No transport found for sessionId");
  }

  try {
    await transport.handlePostMessage(req, res, req.body);
  } catch (error) {
    console.error("Error handling message:", error);
    res.status(500).send("Internal Server Error");
  }
});

// Start server
const port = 3008;
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
  console.log("CORS enabled for http://localhost:5173");
});
