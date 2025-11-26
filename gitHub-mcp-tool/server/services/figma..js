export async function fetchWithRetry(ur, options = {}) {
  try {
    const response = await fetch(url, options);

    if (!response.ok) {
      throw new Error(`Fetch failed with status ${response.status}: ${response.statusText}`);
    }
    return (await response.json());
  } catch (fetchError) {
    console.log(
      `[fetchWithRetry] Initial fetch failed for ${url}: ${fetchError.message}. Likely a corporate proxy or SSL issue. Attempting curl fallback.`,
    );

    const curlHeaders = formatHeadersForCurl(options.headers);
    const curlCommand = `curl -s -L ${curlHeaders.join(" ")} "${url}"`;

    try {
      // Fallback to curl for  corporate networks that have proxies that sometimes block fetch
      console.log(`[fetchWithRetry] Executing curl command: ${curlCommand}`);
      const { stdout, stderr } = await execAsync(curlCommand);

      if (stderr) {
        // curl often outputs progress to stderr, so only treat as error if stdout is empty
        // or if stderr contains typical error keywords.
        if (
          !stdout ||
          stderr.toLowerCase().includes("error") ||
          stderr.toLowerCase().includes("fail")
        ) {
          throw new Error(`Curl command failed with stderr: ${stderr}`);
        }
        console.log(
          `[fetchWithRetry] Curl command for ${url} produced stderr (but might be informational): ${stderr}`,
        );
      }

      if (!stdout) {
        throw new Error("Curl command returned empty stdout.");
      }

      return JSON.parse(stdout);
    } catch (curlError) {
      console.error(`[fetchWithRetry] Curl fallback also failed for ${url}: ${curlError.message}`);
      // Re-throw the original fetch error to give context about the initial failure
      // or throw a new error that wraps both, depending on desired error reporting.
      // For now, re-throwing the original as per the user example's spirit.
      throw fetchError;
    }
  }
}

function formatHeadersForCurl(headers){
  if (!headers) {
    return [];
  }

  const curlHeaders= [];

  if (headers ) {
    headers.forEach((value, key) => {
      curlHeaders.push(`-H "${key}: ${value}"`);
    });
  } else if (Array.isArray(headers)) {
    headers.forEach(([key, value]) => {
      curlHeaders.push(`-H "${key}: ${value}"`);
    });
  } else {
    Object.entries(headers).forEach(([key, value]) => {
      curlHeaders.push(`-H "${key}: ${value}"`);
    });
  }
  return curlHeaders;
}

export function parseFigmaResponse(data){
  const aggregatedComponents = {};
  const aggregatedComponentSets = {};
  let nodesToParse = [];

  if ("nodes" in data) {
    // GetFileNodesResponse
    const nodeResponses = Object.values(data.nodes); // Compute once
    nodeResponses.forEach((nodeResponse) => {
      if (nodeResponse.components) {
        Object.assign(aggregatedComponents, nodeResponse.components);
      }
      if (nodeResponse.componentSets) {
        Object.assign(aggregatedComponentSets, nodeResponse.componentSets);
      }
    });
    nodesToParse = nodeResponses.map((n) => n.document);
  } else {
    // GetFileResponse
    Object.assign(aggregatedComponents, data.components);
    Object.assign(aggregatedComponentSets, data.componentSets);
    nodesToParse = data.document.children;
  }

  const sanitizedComponents = sanitizeComponents(aggregatedComponents);
  const sanitizedComponentSets = sanitizeComponentSets(aggregatedComponentSets);

  const { name, lastModified, thumbnailUrl } = data;

  let globalVars = {
    styles: {},
  };

  const simplifiedNodes = nodesToParse
    .filter(isVisible)
    .map((n) => parseNode(globalVars, n))
    .filter((child) => child !== null && child !== undefined);

  const simplifiedDesign = {
    name,
    lastModified,
    thumbnailUrl: thumbnailUrl || "",
    nodes: simplifiedNodes,
    components: sanitizedComponents,
    componentSets: sanitizedComponentSets,
    globalVars,
  };

  return removeEmptyKeys(simplifiedDesign);
}

export function sanitizeComponents(
  aggregatedComponents
) {
  return Object.fromEntries(
    Object.entries(aggregatedComponents).map(([id, comp]) => [
      id,
      {
        id,
        key: comp.key,
        name: comp.name,
        componentSetId: comp.componentSetId,
      },
    ]),
  );
}

export function sanitizeComponentSets(
  aggregatedComponentSets
){
  return Object.fromEntries(
    Object.entries(aggregatedComponentSets).map(([id, set]) => [
      id,
      {
        id,
        key: set.key,
        name: set.name,
        description: set.description,
      },
    ]),
  );
}

export async function request(endpoint){
    try {
      const baseUrl = "https://api.figma.com/v1";
      console.log(`Calling ${baseUrl}${endpoint}`);
      const apiKey = process.env.FIGMA_API_KEY;
      // Set auth headers based on authentication method
      const headers= {};

      if (!apiKey) {
        throw new Error("Figma API key is not set");
      }
      // Use Personal Access Token with X-Figma-Token header
      console.log("Using Personal Access Token for authentication");
      headers["X-Figma-Token"] = apiKey;

      return await fetchWithRetry(`${baseUrl}${endpoint}`, {
        headers,
      });
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to make request to Figma API: ${error.message}`);
      }
      throw new Error(`Failed to make request to Figma API: ${error}`);
    }
  }



export async function getNode(fileKey, nodeId, depth) {
  const endpoint = `/files/${fileKey}/nodes?ids=${nodeId}${
    depth ? `&depth=${depth}` : ""
  }`;
  const response = await request(endpoint);
  console.log("Got response from getNode, now parsing.");
  writeLogs("figma-raw.yml", response);
  const simplifiedResponse = parseFigmaResponse(response);
  writeLogs("figma-simplified.yml", simplifiedResponse);
  return simplifiedResponse;
}

export async function getFile(fileKey, depth) {
  try {
    const endpoint = `/files/${fileKey}${depth ? `?depth=${depth}` : ""}`;
    console.log(
      `Retrieving Figma file: ${fileKey} (depth: ${depth ?? "default"})`
    );
    const response = await request(endpoint);
    console.log("Got response");
    const simplifiedResponse = parseFigmaResponse(response);
    writeLogs("figma-raw.yml", response);
    writeLogs("figma-simplified.yml", simplifiedResponse);
    return simplifiedResponse;
  } catch (e) {
    console.error("Failed to get file:", e);
    throw e;
  }
}

export async function getImageFills(fileKey, nodes, localPath) {
  if (nodes.length === 0) return [];

  let promises = [];
  const endpoint = `/files/${fileKey}/images`;
  const file = await request(endpoint);
  const { images = {} } = file.meta;
  promises = nodes.map(async ({ imageRef, fileName }) => {
    const imageUrl = images[imageRef];
    if (!imageUrl) {
      return "";
    }
    return downloadFigmaImage(fileName, localPath, imageUrl);
  });
  return Promise.all(promises);
}

export async function getImages(
  fileKey,
  nodes,
  localPath,
  pngScale,
  svgOptions
) {
  const pngIds = nodes
    .filter(({ fileType }) => fileType === "png")
    .map(({ nodeId }) => nodeId);
  const pngFiles =
    pngIds.length > 0
      ? request(
          `/images/${fileKey}?ids=${pngIds.join(
            ","
          )}&format=png&scale=${pngScale}`
        ).then(({ images = {} }) => images)
      : {};

  const svgIds = nodes
    .filter(({ fileType }) => fileType === "svg")
    .map(({ nodeId }) => nodeId);
  const svgParams = [
    `ids=${svgIds.join(",")}`,
    "format=svg",
    `svg_outline_text=${svgOptions.outlineText}`,
    `svg_include_id=${svgOptions.includeId}`,
    `svg_simplify_stroke=${svgOptions.simplifyStroke}`,
  ].join("&");

  const svgFiles =
    svgIds.length > 0
      ? request(`/images/${fileKey}?${svgParams}`).then(
          ({ images = {} }) => images
        )
      : {};

  const files = await Promise.all([pngFiles, svgFiles]).then(([f, l]) => ({
    ...f,
    ...l,
  }));

  const downloads = nodes
    .map(({ nodeId, fileName }) => {
      const imageUrl = files[nodeId];
      if (imageUrl) {
        return downloadFigmaImage(fileName, localPath, imageUrl);
      }
      return false;
    })
    .filter((url) => !!url);

  return Promise.all(downloads);
}


export async function downloadFigmaImage(
  fileName,
  localPath,
  imageUrl,
) {
  try {
    // Ensure local path exists
    if (!fs.existsSync(localPath)) {
      fs.mkdirSync(localPath, { recursive: true });
    }

    // Build the complete file path
    const fullPath = path.join(localPath, fileName);

    // Use fetch to download the image
    const response = await fetch(imageUrl, {
      method: "GET",
    });

    if (!response.ok) {
      throw new Error(`Failed to download image: ${response.statusText}`);
    }

    // Create write stream
    const writer = fs.createWriteStream(fullPath);

    // Get the response as a readable stream and pipe it to the file
    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error("Failed to get response body");
    }

    return new Promise((resolve, reject) => {
      // Process stream
      const processStream = async () => {
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) {
              writer.end();
              break;
            }
            writer.write(value);
          }
        } catch (err) {
          writer.end();
          fs.unlink(fullPath, () => {});
          reject(err);
        }
      };

      // Resolve only when the stream is fully written
      writer.on('finish', () => {
        resolve(fullPath);
      });

      writer.on("error", (err) => {
        reader.cancel();
        fs.unlink(fullPath, () => {});
        reject(new Error(`Failed to write image: ${err.message}`));
      });

      processStream();
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Error downloading image: ${errorMessage}`);
  }
}