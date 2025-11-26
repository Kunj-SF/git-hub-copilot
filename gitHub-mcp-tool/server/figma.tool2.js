import yaml from "js-yaml";
import {
  getFile,
  getImageFills,
  getImages,
  getNode,
} from "./services/figma..js";

export async function getFigmaData({ fileKey, nodeId, depth }) {
  try {
    console.log(
      `Fetching ${depth ? `${depth} layers deep` : "all layers"} of ${
        nodeId ? `node ${nodeId} from file` : `full file`
      } ${fileKey}`
    );

    let file = null;
    if (nodeId) {
      file = await getNode(fileKey, nodeId, depth);
    } else {
      file = await getFile(fileKey, depth);
    }

    console.log(`Successfully fetched file: ${file.name}`);
    const { nodes, globalVars, ...metadata } = file;

    const result = {
      metadata,
      nodes,
      globalVars,
    };

    console.log(`Generating ${outputFormat.toUpperCase()} result from file`);
    const formattedResult =
      outputFormat === "json"
        ? JSON.stringify(result, null, 2)
        : yaml.dump(result);

    console.log("Sending result to client");
    return {
      content: [{ type: "text", text: formattedResult }],
    };
  } catch (error) {
    console.error(`Error fetching file ${fileKey}:`, message);
    return {
      isError: true,
      content: [{ type: "text", text: `Error fetching file: ${message}` }],
    };
  }
}

export async function downloadFigmaImages({
  fileKey,
  nodes,
  localPath,
  svgOptions,
  pngScale,
}) {
  try {
    const imageFills = nodes.filter(({ imageRef }) => !!imageRef);
    const fillDownloads = getImageFills(fileKey, imageFills, localPath);
    const renderRequests = nodes
      .filter(({ imageRef }) => !imageRef)
      .map(({ nodeId, fileName }) => ({
        nodeId,
        fileName,
        fileType: fileName.endsWith(".svg") ? "svg" : "png",
      }));

    const renderDownloads = getImages(
      fileKey,
      renderRequests,
      localPath,
      pngScale,
      svgOptions
    );

    const downloads = await Promise.all([fillDownloads, renderDownloads]).then(
      ([f, r]) => [...f, ...r]
    );

    // If any download fails, return false
    const saveSuccess = !downloads.find((success) => !success);
    return {
      content: [
        {
          type: "text",
          text: saveSuccess
            ? `Success, ${downloads.length} images downloaded: ${downloads.join(
                ", "
              )}`
            : "Failed",
        },
      ],
    };
  } catch (error) {
    Logger.error(`Error downloading images from file ${fileKey}:`, error);
    return {
      isError: true,
      content: [{ type: "text", text: `Error downloading images: ${error}` }],
    };
  }
}
