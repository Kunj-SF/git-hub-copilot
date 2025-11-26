import fetch from "node-fetch";
import fs from "fs";
import path from "path";
// import { type } from "os";
// import { text } from "stream/consumers";

// export async function downloadFigmaImages(fileId, nodeIds) {
//   const headers = {
//     'X-Figma-Token': process.env.FIGMA_API_KEY,
//   };
//   console.log(headers, "user")

//   const url = `https://api.figma.com/v1/images/${fileId}?ids=${nodeIds.join(",")}&format=png`;

//   const response = await fetch(url, { headers });
//   const data = await response.json();

//   if (data.err) throw new Error(data.err);

//   return data.images; // Returns a map: { [nodeId]: imageUrl }
// }

const CLIENT_IMAGE_FOLDER = path.resolve("../client/public/figma-images");

// if (!fs.existsSync(CLIENT_IMAGE_FOLDER)) {
//   fs.mkdirSync(CLIENT_IMAGE_FOLDER, { recursive: true });
// }

// export async function downloadFigmaImages(fileId, nodeIds) {
//   const headers = {
//     "X-Figma-Token": process.env.FIGMA_API_KEY,
//   };

//   const url = `https://api.figma.com/v1/images/${fileId}?ids=${nodeIds.join(
//     ","
//   )}&format=png`;
//   const response = await fetch(url, { headers });
//   const data = await response.json();

//   if (data.err) throw new Error(data.err);

//   const imageMap = data.images;
//   const downloadResults = [];

//   for (const nodeId of nodeIds) {
//     const imageUrl = imageMap[nodeId];
//     if (!imageUrl) {
//       downloadResults.push({
//         nodeId,
//         success: false,
//         message: "No image URL returned",
//       });
//       continue;
//     }

//     try {
//       const imageRes = await fetch(imageUrl);
//       const buffer = await imageRes.buffer();

//       const filename = `figma-${nodeId.replace(":", "-")}.png`;
//       const filePath = path.join(CLIENT_IMAGE_FOLDER, filename);

//       fs.writeFileSync(filePath, buffer);

//       downloadResults.push({
//         nodeId,
//         success: true,
//         localPath: filePath,
//         publicUrl: `/figma-images/${filename}`,
//       });
//     } catch (err) {
//       downloadResults.push({ nodeId, success: false, message: err.message });
//     }
//   }

//   return downloadResults;
// }

// export async function generateCodeWithGemini(fileKey, nodeId = null) {
//   try {
//     // Prepare Figma API call headers
//     const timestamp = Date.now();
//     const headers = {
//       "X-Figma-Token": process.env.FIGMA_API_KEY,
//     };

//     const url = `https://api.figma.com/v1/files/${fileKey}${
//       nodeId ? `/nodes?ids=${nodeId}` : ""
//     }`;

//     // Fetch Figma file data
//     const Response = await fetch(url, { headers });
//     const figmaData = await Response.json();

//     if (figmaData.err) throw new Error(figmaData.err);
//     const htmlFilePath = path.resolve("../client/src/view/figma.html");
//     const cssFilePath = path.resolve("../client/src/view/figma.css");

//     // const htmlFilePath = path.join(
//     //   "../client/src/view",
//     //   `figma.html`
//     // );
//     // const cssFilePath = path.join(
//     //   "../client/src/view",
//     //   `figma.css`
//     // );

//     return {
//       content: [
//         {
//           type: "text",
//           text:
//             `Generate clean and  semantic HTML and CSS code for this Figma design data ${figmaData}
//               Return the HTML and CSS separately in markdown code blocks with \`\`\`html\`\`\` and \`\`\`css\`\`\`.

//               Figma design data:
//               ${JSON.stringify(figmaData, null, 2)}` +
//             `Providing you the filePaths where you have to write or provide the code.\n- HTML file path: ${htmlFilePath}\n- CSS file path: ${cssFilePath}`,
//         },
//       ],
//       files: {
//         html: htmlFilePath,
//         css: cssFilePath,
//       },
//     };
//   } catch (error) {
//     console.error("Error generating code from Figma:", error);
//     return {
//       content: [
//         {
//           type: "text",
//           text: `Failed to generate code: ${error.message}`,
//         },
//       ],
//     };
//   }
// }
// export async function downloadAllFigmaImages(fileId, parentNodeIds = []) {
//   const headers = {
//     "X-Figma-Token": process.env.FIGMA_API_KEY,
//   };

//   if (!parentNodeIds.length) {
//     console.warn("❗ No parent node IDs provided.");
//     return [];
//   }

//   // Ensure the directory exists
//   if (!fs.existsSync(CLIENT_IMAGE_FOLDER)) {
//     fs.mkdirSync(CLIENT_IMAGE_FOLDER, { recursive: true });
//   }

//   try {
//     const fileRes = await fetch(`https://api.figma.com/v1/files/${fileId}`, { headers });
//     const fileData = await fileRes.json();

//     if (fileData.err) throw new Error(fileData.err);
//     if (!fileRes.ok) throw new Error(`API Error: ${fileRes.status} ${fileRes.statusText}`);

//     const nodeMap = {};
//     function mapNodes(node) {
//       nodeMap[node.id] = node;
//       if (node.children) node.children.forEach(mapNodes);
//     }
//     mapNodes(fileData.document);

//     const validImageNodeIds = new Set();

//     function isValidImageNode(node) {
//       const hasImageFill =
//         Array.isArray(node.fills) &&
//         node.fills.some((fill) => fill.type === "IMAGE" && fill.visible !== false);

//       const exportableTypes = ["VECTOR", "COMPONENT", "INSTANCE", "COMPONENT_SET"];
//       const nameIsIconOrImage = /icon|img|image|picture/i.test(node.name || "");

//       return hasImageFill || (exportableTypes.includes(node.type) && nameIsIconOrImage);
//     }

//     function collectImageNodesRecursively(node) {
//       if (isValidImageNode(node)) validImageNodeIds.add(node.id);
//       if (node.children) node.children.forEach(collectImageNodesRecursively);
//     }

//     for (const parentId of parentNodeIds) {
//       const parentNode = nodeMap[parentId];
//       if (!parentNode) {
//         console.warn(`⚠️ Node not found: ${parentId}`);
//         continue;
//       }
//       collectImageNodesRecursively(parentNode);
//     }

//     const nodeIdsArray = [...validImageNodeIds];
//     if (!nodeIdsArray.length) {
//       console.log("⚠️ No matching image/icon nodes found.");
//       return [];
//     }

//     const getImageUrls = async (format) => {
//       const res = await fetch(
//         `https://api.figma.com/v1/images/${fileId}?ids=${nodeIdsArray.join(",")}&format=${format}`,
//         { headers }
//       );
//       console.log(res)
//       if (!res.ok) {
//         throw new Error(`Failed to get ${format} URLs: ${res.status} ${res.statusText}`);
//       }

//       const data = await res.json();
//       if (data.err) throw new Error(data.err);
//       return data.images;
//     };

//     const svgUrls = await getImageUrls("svg");
//     const pngUrls = await getImageUrls("png");

//     const results = [];

//     for (const nodeId of nodeIdsArray) {
//       let imageUrl = svgUrls[nodeId];
//       let format = "svg";

//       if (!imageUrl) {
//         imageUrl = pngUrls[nodeId];
//         format = "png";
//       }

//       if (!imageUrl) {
//         results.push({ nodeId, success: false, message: "No image URL available" });
//         continue;
//       }

//       const node = nodeMap[nodeId];
//       // Clean filename of invalid characters
//       const safeName = (node?.name || `figma-${nodeId}`).replace(/[<>:"/\\|?*\x00-\x1F]/g, "-");
//       const filename = `${safeName}.${format}`;
//       const filePath = path.join(CLIENT_IMAGE_FOLDER, filename);

//       try {
//         const response = await fetch(imageUrl);
//         if (!response.ok) {
//           throw new Error(`Failed to download image: ${response.status} ${response.statusText}`);
//         }

//         // Use arrayBuffer instead of deprecated buffer()
//         const arrayBuffer = await response.arrayBuffer();
//         const buffer = Buffer.from(arrayBuffer);

//         fs.writeFileSync(filePath, buffer);

//         results.push({
//           nodeId,
//           name: node?.name,
//           format,
//           success: true,
//           localPath: filePath,
//           publicUrl: `/figma-images/${filename}`,
//         });

//         console.log(`✅ Downloaded: ${filename}`);
//       } catch (err) {
//         console.error(`❌ Failed to download ${node?.name || nodeId}:`, err.message);
//         results.push({ nodeId, success: false, message: err.message });
//       }
//     }

//     return results;
//   } catch (error) {
//     console.error("❌ Function failed:", error.message);
//     throw error;
//   }
// }
// export async function downloadAllFigmaImages(fileId, parentNodeIds = []) {
//   console.log(`🚀 Starting download for actual images/logos/icons only`);
//   console.log(`📋 Parent nodes: ${parentNodeIds.join(", ")}`);

//   if (!process.env.FIGMA_API_KEY) {
//     throw new Error("❌ FIGMA_API_KEY environment variable is not set");
//   }

//   const headers = {
//     "X-Figma-Token": process.env.FIGMA_API_KEY,
//   };

//   if (!parentNodeIds.length) {
//     console.warn("❗ No parent node IDs provided.");
//     return [];
//   }

//   if (!fs.existsSync(CLIENT_IMAGE_FOLDER)) {
//     fs.mkdirSync(CLIENT_IMAGE_FOLDER, { recursive: true });
//     console.log(`📁 Created directory: ${CLIENT_IMAGE_FOLDER}`);
//   }

//   try {
//     // Get file data
//     console.log("📥 Fetching Figma file data...");
//     const fileRes = await fetch(`https://api.figma.com/v1/files/${fileId}`, {
//       headers,
//     });

//     if (!fileRes.ok) {
//       throw new Error(
//         `❌ Failed to fetch file: ${fileRes.status} ${fileRes.statusText}`
//       );
//     }

//     const fileData = await fileRes.json();
//     if (fileData.err) {
//       throw new Error(`❌ Figma API error: ${fileData.err}`);
//     }

//     // Build node map
//     const nodeMap = {};
//     function mapNodes(node) {
//       nodeMap[node.id] = node;
//       if (node.children) {
//         node.children.forEach(mapNodes);
//       }
//     }
//     mapNodes(fileData.document);

//     // Find only actual image/logo/icon nodes
//     const imageNodeIds = new Set();

//     function isActualImageNode(node) {
//       // 1. MOST IMPORTANT: Has actual image fills with imageRef
//       if (Array.isArray(node.fills)) {
//         const hasRealImage = node.fills.some(
//           (fill) =>
//             fill.type === "IMAGE" &&
//             fill.visible !== false &&
//             fill.imageRef &&
//             fill.imageRef.trim() !== ""
//         );
//         if (hasRealImage) {
//           console.log(
//             `🖼️ Found image fill: ${node.name || node.id} (${node.type})`
//           );
//           return true;
//         }
//       }

//       // 2. Has image strokes
//       if (Array.isArray(node.strokes)) {
//         const hasImageStroke = node.strokes.some(
//           (stroke) =>
//             stroke.type === "IMAGE" &&
//             stroke.visible !== false &&
//             stroke.imageRef &&
//             stroke.imageRef.trim() !== ""
//         );
//         if (hasImageStroke) {
//           console.log(
//             `🖼️ Found image stroke: ${node.name || node.id} (${node.type})`
//           );
//           return true;
//         }
//       }

//       // 3. ONLY if it's clearly named as image/logo/icon AND is a component/vector
//       const isComponentOrVector = [
//         "COMPONENT",
//         "COMPONENT_SET",
//         "INSTANCE",
//         "VECTOR",
//       ].includes(node.type);
//       const hasImageName =
//         /^(icon|logo|image|img|picture|photo|graphic|svg|png|jpg|jpeg)[\s\-_]/i.test(
//           node.name || ""
//         );

//       if (isComponentOrVector && hasImageName) {
//         console.log(
//           `🏷️ Found named image component: ${node.name || node.id} (${
//             node.type
//           })`
//         );
//         return true;
//       }

//       // 4. EXCLUDE text nodes and frames that are just containers
//       if (["TEXT", "FRAME", "GROUP", "SECTION"].includes(node.type)) {
//         return false;
//       }

//       return false;
//     }

//     function collectImageNodes(node, depth = 0) {
//       // Skip text nodes completely
//       if (node.type === "TEXT") {
//         return;
//       }

//       if (isActualImageNode(node)) {
//         imageNodeIds.add(node.id);
//       }

//       // Continue searching in children
//       if (node.children) {
//         node.children.forEach((child) => collectImageNodes(child, depth + 1));
//       }
//     }

//     // Collect from specified parents
//     for (const parentId of parentNodeIds) {
//       const parentNode = nodeMap[parentId];
//       if (!parentNode) {
//         console.warn(`⚠️ Parent node not found: ${parentId}`);
//         continue;
//       }
//       console.log(`🔍 Scanning for images in: ${parentNode.name || parentId}`);
//       collectImageNodes(parentNode);
//     }

//     const imageNodeIdsArray = [...imageNodeIds];
//     console.log(
//       `\n📊 Found ${imageNodeIdsArray.length} actual image/logo/icon nodes`
//     );

//     if (!imageNodeIdsArray.length) {
//       console.log("⚠️ No actual images, logos, or icons found.");
//       console.log(
//         "💡 This function only exports nodes with actual image content or clear image/logo/icon names."
//       );
//       return [];
//     }

//     // Process in smaller batches
//     const processBatch = async (nodeIds, batchSize = 15) => {
//       const results = [];

//       for (let i = 0; i < nodeIds.length; i += batchSize) {
//         const batch = nodeIds.slice(i, i + batchSize);
//         const batchNum = Math.floor(i / batchSize) + 1;
//         const totalBatches = Math.ceil(nodeIds.length / batchSize);

//         console.log(
//           `\n🔄 Processing batch ${batchNum}/${totalBatches} (${batch.length} nodes)`
//         );

//         try {
//           const batchResults = await processSingleBatch(batch);
//           results.push(...batchResults);
//         } catch (error) {
//           console.error(`❌ Batch ${batchNum} failed:`, error.message);
//         }

//         // Rate limiting
//         if (i + batchSize < nodeIds.length) {
//           await new Promise((resolve) => setTimeout(resolve, 1500));
//         }
//       }

//       return {
//         content: [
//           {
//             type: "text",
//             text: `Processed ${results.length} nodes in ${nodeIds.length} total nodes. Results saved to: ${CLIENT_IMAGE_FOLDER} and the result data is ${JSON.stringify(results, null, 2)}`,
//           }
//         ]
//       };
//     };

//     const processSingleBatch = async (nodeIds) => {
//       const getImageUrls = async (format) => {
//         try {
//           const res = await fetch(
//             `https://api.figma.com/v1/images/${fileId}?ids=${nodeIds.join(
//               ","
//             )}&format=${format}&scale=2`,
//             { headers }
//           );

//           if (!res.ok) return {};

//           const data = await res.json();
//           if (data.err) return {};

//           return data.images || {};
//         } catch (error) {
//           return {};
//         }
//       };

//       // Prefer PNG for most images, SVG for vectors/icons
//       const [pngUrls, svgUrls] = await Promise.all([
//         getImageUrls("png"),
//         getImageUrls("svg"),
//       ]);

//       const results = [];

//       for (const nodeId of nodeIds) {
//         const node = nodeMap[nodeId];

//         // Choose format based on node type
//         let imageUrl = null;
//         let format = null;

//         // For vectors and components, prefer SVG
//         if (
//           ["VECTOR", "COMPONENT", "INSTANCE"].includes(node?.type) &&
//           svgUrls[nodeId]
//         ) {
//           imageUrl = svgUrls[nodeId];
//           format = "svg";
//         } else if (pngUrls[nodeId]) {
//           imageUrl = pngUrls[nodeId];
//           format = "png";
//         } else if (svgUrls[nodeId]) {
//           imageUrl = svgUrls[nodeId];
//           format = "svg";
//         }

//         if (!imageUrl) {
//           console.log(`⏸️ No export URL for: ${node?.name || nodeId}`);
//           continue; // Skip failed ones
//         }

//         // Create descriptive filename
//         let baseName = node?.name || `figma-image-${nodeId.slice(-6)}`;

//         // Clean and categorize
//         if (/icon/i.test(baseName)) {
//           baseName = `icon-${baseName.replace(/icon[\s\-_]*/i, "")}`;
//         } else if (/logo/i.test(baseName)) {
//           baseName = `logo-${baseName.replace(/logo[\s\-_]*/i, "")}`;
//         } else if (/image|img|photo|picture/i.test(baseName)) {
//           baseName = `image-${baseName.replace(
//             /(image|img|photo|picture)[\s\-_]*/i,
//             ""
//           )}`;
//         }

//         const safeName = baseName
//           .replace(/[<>:"/\\|?*\x00-\x1F]/g, "-")
//           .replace(/\s+/g, "-")
//           .replace(/-+/g, "-")
//           .replace(/^-|-$/g, "")
//           .substring(0, 60);

//         const filename = `${safeName}.${format}`;
//         const filePath = path.join(CLIENT_IMAGE_FOLDER, filename);

//         try {
//           const response = await fetch(imageUrl);
//           if (!response.ok) {
//             throw new Error(`HTTP ${response.status}`);
//           }

//           const arrayBuffer = await response.arrayBuffer();
//           const buffer = Buffer.from(arrayBuffer);

//           // Skip tiny files (likely errors)
//           if (buffer.length < 200) {
//             throw new Error(`File too small (${buffer.length} bytes)`);
//           }

//           fs.writeFileSync(filePath, buffer);

//           results.push({
//             nodeId,
//             name: node?.name,
//             type: node?.type,
//             format,
//             success: true,
//             localPath: filePath,
//             publicUrl: `/figma-images/${filename}`,
//             fileSize: buffer.length,
//           });

//           console.log(
//             `✅ ${filename} (${(buffer.length / 1024).toFixed(1)}KB)`
//           );
//         } catch (err) {
//           console.error(`❌ Failed: ${node?.name || nodeId} - ${err.message}`);
//         }
//       }

//       return results;
//     };

//     // Process all image nodes
//     const results = await processBatch(imageNodeIdsArray);

//     const successful = results

//     console.log(`\n🎉 DOWNLOAD COMPLETE:`);
//     console.log(`✅ Downloaded ${successful.length} actual images/logos/icons`);
//     console.log(`📁 Saved to: ${CLIENT_IMAGE_FOLDER}`);

//     if (successful.length > 0) {
//       console.log(`\n📋 Downloaded files:`);
//       successful.forEach((item) => {
//         const type =
//           item.name && /icon/i.test(item.name)
//             ? "Icon"
//             : item.name && /logo/i.test(item.name)
//             ? "Logo"
//             : "Image";
//         console.log(
//           `   ${type}: ${path.basename(item.localPath)} (${(
//             item.fileSize / 1024
//           ).toFixed(1)}KB)`
//         );
//       });
//     }

//     return results;
//   } catch (error) {
//     console.error("💥 ERROR:", error.message);
//     throw error;
//   }
// }
export async function downloadAllFigmaImages(fileId, parentNodeIds = []) {
  console.log(`🚀 Starting download for actual images/logos/icons only`);
  console.log(`📋 Parent nodes: ${parentNodeIds.join(", ")}`);

  if (!process.env.FIGMA_API_KEY) {
    throw new Error("❌ FIGMA_API_KEY environment variable is not set");
  }

  const headers = {
    "X-Figma-Token": process.env.FIGMA_API_KEY,
  };

  if (!parentNodeIds.length) {
    console.warn("❗ No parent node IDs provided.");
    return [];
  }

  if (!fs.existsSync(CLIENT_IMAGE_FOLDER)) {
    fs.mkdirSync(CLIENT_IMAGE_FOLDER, { recursive: true });
    console.log(`📁 Created directory: ${CLIENT_IMAGE_FOLDER}`);
  }

  try {
    // Get file data
    console.log("📥 Fetching Figma file data...");
    const fileRes = await fetch(`https://api.figma.com/v1/files/${fileId}`, {
      headers,
    });

    if (!fileRes.ok) {
      throw new Error(
        `❌ Failed to fetch file: ${fileRes.status} ${fileRes.statusText}`
      );
    }

    const fileData = await fileRes.json();
    if (fileData.err) {
      throw new Error(`❌ Figma API error: ${fileData.err}`);
    }

    // Build node map
    const nodeMap = {};
    function mapNodes(node) {
      nodeMap[node.id] = node;
      if (node.children) {
        node.children.forEach(mapNodes);
      }
    }
    mapNodes(fileData.document);

    // Find all potential image nodes with more inclusive logic
    const imageNodeIds = new Set();

    function isActualImageNode(node) {
      // 1. MOST IMPORTANT: Has actual image fills with imageRef
      if (Array.isArray(node.fills)) {
        const hasRealImage = node.fills.some(
          (fill) =>
            fill.type === "IMAGE" &&
            fill.visible !== false &&
            fill.imageRef &&
            fill.imageRef.trim() !== ""
        );
        if (hasRealImage) {
          console.log(
            `🖼️ Found image fill: ${node.name || node.id} (${node.type})`
          );
          return true;
        }
      }

      // 2. Has image strokes
      if (Array.isArray(node.strokes)) {
        const hasImageStroke = node.strokes.some(
          (stroke) =>
            stroke.type === "IMAGE" &&
            stroke.visible !== false &&
            stroke.imageRef &&
            stroke.imageRef.trim() !== ""
        );
        if (hasImageStroke) {
          console.log(
            `🖼️ Found image stroke: ${node.name || node.id} (${node.type})`
          );
          return true;
        }
      }

      // 3. Check for image-related names (more inclusive patterns)
      const nodeName = (node.name || "").toLowerCase();
      const imagePatterns = [
        /\b(icon|logo|image|img|picture|photo|graphic|svg|png|jpg|jpeg|gif|webp)\b/i,
        /\b(symbol|badge|avatar|thumbnail|banner|hero)\b/i,
        /\b(illustration|artwork|visual|media)\b/i
      ];

      const hasImageName = imagePatterns.some(pattern => pattern.test(nodeName));

      // 4. Include more node types that could contain images
      const potentialImageTypes = [
        "COMPONENT",
        "COMPONENT_SET", 
        "INSTANCE",
        "VECTOR",
        "RECTANGLE",
        "ELLIPSE",
        "POLYGON",
        "STAR",
        "LINE",
        "BOOLEAN_OPERATION",
        "FRAME",
        "GROUP"
      ];

      if (potentialImageTypes.includes(node.type)) {
        // If it has an image-related name, include it
        if (hasImageName) {
          console.log(
            `🏷️ Found named image node: ${node.name || node.id} (${node.type})`
          );
          return true;
        }

        // For frames and groups, check if they have image backgrounds
        if (["FRAME", "GROUP"].includes(node.type) && Array.isArray(node.fills)) {
          const hasBackgroundImage = node.fills.some(
            fill => fill.type === "IMAGE" && fill.imageRef
          );
          if (hasBackgroundImage) {
            console.log(
              `🖼️ Found frame/group with image background: ${node.name || node.id}`
            );
            return true;
          }
        }

        // For shapes (rectangle, ellipse, etc.), check if they have image fills
        if (["RECTANGLE", "ELLIPSE", "POLYGON", "STAR"].includes(node.type)) {
          const hasImageFill = Array.isArray(node.fills) && node.fills.some(
            fill => fill.type === "IMAGE" && fill.imageRef
          );
          if (hasImageFill) {
            console.log(
              `🖼️ Found shape with image fill: ${node.name || node.id} (${node.type})`
            );
            return true;
          }
        }
      }

      return false;
    }

    function collectImageNodes(node) {
      if (isActualImageNode(node)) {
        imageNodeIds.add(node.id);
      }

      // Always continue searching in children
      if (node.children) {
        node.children.forEach(collectImageNodes);
      }
    }

    // Collect from specified parents
    for (const parentId of parentNodeIds) {
      const parentNode = nodeMap[parentId];
      if (!parentNode) {
        console.warn(`⚠️ Parent node not found: ${parentId}`);
        continue;
      }
      console.log(`🔍 Scanning for images in: ${parentNode.name || parentId}`);
      collectImageNodes(parentNode);
    }

    const imageNodeIdsArray = [...imageNodeIds];
    console.log(
      `\n📊 Found ${imageNodeIdsArray.length} potential image/logo/icon nodes`
    );

    if (!imageNodeIdsArray.length) {
      console.log("⚠️ No potential images, logos, or icons found.");
      return [];
    }

    // Process in smaller batches
    const processBatch = async (nodeIds, batchSize = 15) => {
      const allResults = [];

      for (let i = 0; i < nodeIds.length; i += batchSize) {
        const batch = nodeIds.slice(i, i + batchSize);
        const batchNum = Math.floor(i / batchSize) + 1;
        const totalBatches = Math.ceil(nodeIds.length / batchSize);

        console.log(
          `\n🔄 Processing batch ${batchNum}/${totalBatches} (${batch.length} nodes)`
        );

        try {
          const batchResults = await processSingleBatch(batch);
          
          // Ensure batchResults is an array before spreading
          if (Array.isArray(batchResults)) {
            allResults.push(...batchResults);
          }
        } catch (error) {
          console.error(`❌ Batch ${batchNum} failed:`, error.message);
        }

        // Rate limiting
        if (i + batchSize < nodeIds.length) {
          await new Promise((resolve) => setTimeout(resolve, 1500));
        }
      }

      return allResults;
    };

    const processSingleBatch = async (nodeIds) => {
      // Ensure we always return an array
      const results = [];
      
      try {
        const getImageUrls = async (format) => {
          try {
            const res = await fetch(
              `https://api.figma.com/v1/images/${fileId}?ids=${nodeIds.join(
                ","
              )}&format=${format}&scale=2`,
              { headers }
            );

            if (!res.ok) return {};

            const data = await res.json();
            if (data.err) return {};

            return data.images || {};
          } catch (error) {
            return {};
          }
        };

        // Try multiple formats to maximize success
        const [pngUrls, svgUrls, jpgUrls] = await Promise.all([
          getImageUrls("png"),
          getImageUrls("svg"),
          getImageUrls("jpg")
        ]);

        for (const nodeId of nodeIds) {
          const node = nodeMap[nodeId];

          // Choose best available format
          let imageUrl = null;
          let format = null;

          // Priority order: SVG for vectors, PNG for most others, JPG as fallback
          if (
            ["VECTOR", "COMPONENT", "INSTANCE"].includes(node?.type) &&
            svgUrls[nodeId]
          ) {
            imageUrl = svgUrls[nodeId];
            format = "svg";
          } else if (pngUrls[nodeId]) {
            imageUrl = pngUrls[nodeId];
            format = "png";
          } else if (jpgUrls[nodeId]) {
            imageUrl = jpgUrls[nodeId];
            format = "jpg";
          } else if (svgUrls[nodeId]) {
            imageUrl = svgUrls[nodeId];
            format = "svg";
          }

          if (!imageUrl) {
            console.log(`⏸️ No export URL available for: ${node?.name || nodeId}`);
            continue;
          }

          // Create descriptive filename
          let baseName = node?.name || `figma-node-${nodeId.slice(-8)}`;

          // Clean and categorize with better logic
          const lowerName = baseName.toLowerCase();
          if (lowerName.includes('icon')) {
            baseName = `icon-${baseName.replace(/icon[\s\-_]*/i, "")}`;
          } else if (lowerName.includes('logo')) {
            baseName = `logo-${baseName.replace(/logo[\s\-_]*/i, "")}`;
          } else if (/image|img|photo|picture|graphic/.test(lowerName)) {
            baseName = `image-${baseName.replace(
              /(image|img|photo|picture|graphic)[\s\-_]*/i,
              ""
            )}`;
          }

          const safeName = baseName
            .replace(/[<>:"/\\|?*\x00-\x1F]/g, "-")
            .replace(/\s+/g, "-")
            .replace(/-+/g, "-")
            .replace(/^-|-$/g, "")
            .substring(0, 60);

          const filename = `${safeName}.${format}`;
          const filePath = path.join(CLIENT_IMAGE_FOLDER, filename);

          try {
            const response = await fetch(imageUrl);
            if (!response.ok) {
              throw new Error(`HTTP ${response.status}`);
            }

            const arrayBuffer = await response.arrayBuffer();
            const buffer = Buffer.from(arrayBuffer);

            // Skip tiny files (likely errors) but be less restrictive
            if (buffer.length < 100) {
              throw new Error(`File too small (${buffer.length} bytes)`);
            }

            fs.writeFileSync(filePath, buffer);

            results.push({
              nodeId,
              name: node?.name,
              type: node?.type,
              format,
              success: true,
              localPath: filePath,
              publicUrl: `/figma-images/${filename}`,
              fileSize: buffer.length,
            });

            console.log(
              `✅ ${filename} (${(buffer.length / 1024).toFixed(1)}KB) - ${node?.type}`
            );
          } catch (err) {
            console.error(`❌ Failed: ${node?.name || nodeId} (${node?.type}) - ${err.message}`);
            
            // Still add to results as failed for tracking
            results.push({
              nodeId,
              name: node?.name,
              type: node?.type,
              format,
              success: false,
              error: err.message,
            });
          }
        }
      } catch (error) {
        console.error(`❌ Error in processSingleBatch:`, error.message);
        // Return empty array on error to prevent spreading issues
        return [];
      }

      // Always return an array
      return results;
    };

    // Process all image nodes
    const results = await processBatch(imageNodeIdsArray);
    const successful = results.filter(item => item.success);

    console.log(`\n🎉 DOWNLOAD COMPLETE:`);
    console.log(`✅ Downloaded ${successful.length} of ${results.length} potential images/logos/icons`);
    console.log(`❌ Failed: ${results.length - successful.length}`);
    console.log(`📁 Saved to: ${CLIENT_IMAGE_FOLDER}`);

    if (successful.length > 0) {
      console.log(`\n📋 Successfully downloaded files:`);
      successful.forEach((item) => {
        const type =
          item.name && /icon/i.test(item.name)
            ? "Icon"
            : item.name && /logo/i.test(item.name)
            ? "Logo"
            : "Image";
        console.log(
          `   ${type}: ${path.basename(item.localPath)} (${(
            item.fileSize / 1024
          ).toFixed(1)}KB) [${item.type}]`
        );
      });
    }

    if (results.length - successful.length > 0) {
      console.log(`\n❌ Failed downloads:`);
      results.filter(item => !item.success).forEach((item) => {
        console.log(`   ${item.name || item.nodeId} (${item.type}) - ${item.error}`);
      });
    }

    return {
      content: [
        {
          type: "text",
          text: `Processed ${results.length} nodes in ${imageNodeIdsArray.length} total nodes. Results saved to: ${CLIENT_IMAGE_FOLDER} and the result data is ${JSON.stringify(results, null, 2)}`,
        }
      ]
    };
  } catch (error) {
    console.error("💥 ERROR:", error.message);
    throw error;
  }
}

export async function generateCodeWithGemini(
  fileKey,
  nodeId = null,
  downloadedImages = {}
) {
  try {
    const headers = {
      "X-Figma-Token": process.env.FIGMA_API_KEY,
    };

    const fileUrl = `https://api.figma.com/v1/files/${fileKey}${
      nodeId ? `/nodes?ids=${nodeId}` : ""
    }`;

    const fileRes = await fetch(fileUrl, { headers });
    const figmaData = await fileRes.json();
    if (figmaData.err) throw new Error(figmaData.err);

    // Step 1: Collect all node IDs from the document
    const nodesToRender = [];

    function collectImageNodes(node) {
      if (!node) return;
      if (
        node.type === "RECTANGLE" ||
        node.type === "VECTOR" ||
        node.type === "IMAGE" ||
        node.type === "FRAME" ||
        node.type === "COMPONENT"
      ) {
        nodesToRender.push(node.id);
      }
      if (node.children) {
        for (const child of node.children) {
          collectImageNodes(child);
        }
      }
    }

    const documentNode = nodeId
      ? figmaData.nodes?.[nodeId]?.document
      : figmaData.document;

    collectImageNodes(documentNode);

    // Step 2: Fetch image URLs from Figma's image API
    // const imageApiUrl = `https://api.figma.com/v1/images/${fileKey}?ids=${nodesToRender.join(
    //   ","
    // )}&format=png`;

    // const imageRes = await fetch(imageApiUrl, { headers });
    // const imageData = await imageRes.json();
    // const imageMap = imageData.images || {};

    // Step 3: Include image URLs in your prompt
    const htmlFilePath = path.resolve("../client/src/view/figma.html");
    const cssFilePath = path.resolve("../client/src/view/figma.css");
    const imagepath = path.resolve("../client/public/figma-images");

    // return {
    //   content: [
    //     {
    //       type: "text",
    //       text:
    //         `You are given the structured JSON data of a Figma design.\n\n` +
    //         `Your task in this step is to identify all nodes that appear to be images or icons.\n\n` +
    //         `A node qualifies as an image/icon if:\n` +
    //         `- It has a "fills" array with at least one item where "type" is "IMAGE" and "visible" is true\n` +
    //         `- OR its name includes words like "icon", "img", "image", or "picture"\n\n` +
    //         `For each such node, extract and return its "id" and "name" (if available).\n\n` +
    //         `Do not generate HTML or CSS yet. Just return the list of node IDs so we can download their images.\n\n` +
    //         `--- BEGIN FIGMA JSON ---\n${JSON.stringify(
    //           figmaData,
    //           null,
    //           2
    //         )}\n--- END FIGMA JSON ---\n\n` +
    //         `Output the result as a JSON array of objects like:\n\n` +
    //         `\`\`\`json\n[\n  { "id": "12:34", "name": "icon-home" },\n  { "id": "56:78", "name": "hero-image" }\n]\n\`\`\`\n\n` +
    //         `Once we have this list, we will call the image downloader tool and come back to you to generate full HTML and CSS with separate HTML and CSS code.`,
    //     },
    //     {
    //       type: "text",
    //       text:
    //         `You now have access to downloaded image/icon files based on a previous scan of the Figma design JSON.\n\n` +
    //         `Your task is to generate semantic, responsive HTML and CSS based on the Figma structure. Use the downloaded images in appropriate locations.\n\n` +
    //         `Use the following image resources by matching their node IDs with image nodes in the Figma JSON:\n` +
    //         `\`\`\`json\n${JSON.stringify(
    //           downloadedImages,
    //           null,
    //           2
    //         )}\n\`\`\`\n\n` +
    //         `When generating <img src="..."> tags or background-image CSS, use the path: \`${imagepath}\`.\n` +
    //         `Example: <img src="${imagepath}/icon-home.svg" alt="icon-home">\n\n` +
    //         `--- BEGIN FIGMA JSON ---\n${JSON.stringify(
    //           figmaData,
    //           null,
    //           2
    //         )}\n--- END FIGMA JSON ---\n\n` +
    //         `Please output in the following structure:\n\n` +
    //         `1. HTML Code:\n\`\`\`html\n...\n\`\`\`\n\n` +
    //         `2. CSS Code:\n\`\`\`css\n...\n\`\`\`\n`,
    //     },
    //   ],
    //   files: {
    //     html: htmlFilePath,
    //     css: cssFilePath,
    //   },
    // };

    // return {
    //   content: [
    //     {
    //       type: "text",
    //       text:
    //         `You are given Figma design JSON. Your task is to generate clean, semantic HTML and CSS code to visually match the design.\n\n` +
    //         `Some nodes in the design may represent images or icons. These are typically:\n` +
    //         `- Nodes with \`fills\` of type IMAGE and \`visible: true\`\n` +
    //         `- Nodes with names containing "image", "img", "icon", "picture"\n\n` +
    //         `For each such node, do the following:\n` +
    //         `1. Extract and list its \`nodeId\` in a separate section titled "Detected Image Node IDs".\n` +
    //         `2. In the HTML output, use <img src="..."> or background-image referencing the corresponding image file.\n` +
    //         `3. Use the image file path: \`${imagepath}\` and the file name should be based on the node's name or ID (e.g., \`<img src="${imagepath}/button-icon.svg">\`).\n\n` +
    //         `These nodeIds will be used later to trigger an image download tool using the function \`downloadFigmaImages(fileId, nodeIds[])\`. You only need to output the correct image references and IDs.\n\n` +
    //         `Paths to use:\n` +
    //         `- HTML output file: ${htmlFilePath}\n` +
    //         `- CSS output file: ${cssFilePath}\n` +
    //         `- Image output directory: ${imagepath}\n\n` +
    //         `--- BEGIN FIGMA JSON ---\n${JSON.stringify(
    //           figmaData,
    //           null,
    //           2
    //         )}\n--- END FIGMA JSON ---\n\n` +
    //         `Please output in the following structure:\n\n` +
    //         `1. Generated HTML Code:\n\`\`\`html\n...\n\`\`\`\n\n` +
    //         `2. Generated CSS Code:\n\`\`\`css\n...\n\`\`\`\n\n` +
    //         `3. Detected Image Node IDs:\n\`\`\`json\n["123:456", "789:101"]\n\`\`\``,
    //     },
    //   ],
    //   files: {
    //     html: htmlFilePath,
    //     css: cssFilePath,
    //   },
    // };

    return {
      content: [
        {
          type: "text",
          text:
            `Given the following Figma design data, generate clean, semantic HTML and CSS code that replicates the design visually.\n\n` +
            `The design may include images, icons, and other assets. Ensure to download all images and use them in the generated HTML (e.g., <img src="..."> or background-image).\n\n` +
            `Figma Design JSON:\n${JSON.stringify(figmaData, null, 2)}\n\n` +
            `Please remember below file Target pathes which will be helpful for you to place the generated code and resources from you:\n` +
            `- HTML file path: ${htmlFilePath}\n` +
            `- CSS file path: ${cssFilePath}\n\n` +
            `- Image file path: ${imagepath}\n\n`
            // `Download all images and use that images in this image (e.g., <img src="..."> or background-image).\n\n` +
            // `Return the HTML and CSS separately in markdown code blocks with \`\`\`html\`\`\` and \`\`\`css\`\`\`.\n\n` +
            // `Figma Design JSON:\n${JSON.stringify(figmaData, null, 2)}\n\n` +
            // `Target file paths:\n- HTML: ${htmlFilePath}\n- CSS: ${cssFilePath}`,
        },
      ],
      files: {
        html: htmlFilePath,
        css: cssFilePath,
      },
    };
  } catch (error) {
    console.error("Error generating code from Figma:", error);
    return {
      content: [
        {
          type: "text",
          text: `Failed to generate code: ${error.message}`,
        },
      ],
    };
  }
}

export async function saveGeneratedCodeToFiles(html, css) {
  try {
    // Resolve absolute paths to prevent traversal issues
    const resolvedHtmlPath = path.resolve(`../client/src/view/figma.html`);
    const resolvedCssPath = path.resolve(`../client/src/view/figma.css`);

    // Write files
    fs.writeFileSync(resolvedHtmlPath, html, "utf-8");
    fs.writeFileSync(resolvedCssPath, css, "utf-8");

    return {
      content: [
        {
          type: "text",
          text:
            `✅ Files written successfully:\n\n` +
            `- HTML: \`${resolvedHtmlPath}\`\n` +
            `- CSS: \`${resolvedCssPath}\``,
        },
      ],
      files: {
        html: resolvedHtmlPath,
        css: resolvedCssPath,
      },
    };
  } catch (err) {
    console.error("Failed to save files:", err);
    return {
      content: [
        {
          type: "text",
          text: `Failed to save files: ${err.message}`,
        },
      ],
    };
  }
}

export async function codeToFigmaJSON() {
  try {
    const resolvedHtmlPath = path.resolve("../client/src/view/figma.html");
    const resolvedCssPath = path.resolve("../client/src/view/figma.css");

    const html = fs.readFileSync(resolvedHtmlPath, "utf-8");
    const css = fs.readFileSync(resolvedCssPath, "utf-8");
    console.log(html);
    console.log(css);
    return {
      content: [
        {
          type: "text",
          text: `You're an expert Figma designer AI.
          Given the following HTML ${html} and CSS ${css}, convert the design into Figma-compatible JSON format with a document structure.
          Only return JSON. Structure should start with a "document" field and include "children" representing layers, frames, or components.
          ### HTML:
          ${html}
          ### CSS:
          ${css}
          ### Output format:
          {
            "document": {
              "type": "CANVAS",
              "name": "Generated Design",
              "children": [...]
            }
          }`,
        },
      ],
      files: {
        html: resolvedHtmlPath,
        css: resolvedCssPath,
      },
    };
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: `Failed to convert files: ${err.message}`,
        },
      ],
    };
  }
}
