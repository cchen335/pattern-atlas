import type {
  CanvasNode,
  ImageNodeContent,
  LinkNodeContent,
  PersonNodeContent,
  TextNodeContent,
} from "@/types/node";
import type { ZoneId } from "@/types/atlas";

export function buildCanvasContext(zoneId: ZoneId, nodes: CanvasNode[]) {
  if (nodes.length === 0) {
    return `Zone: ${zoneId}\nCanvas nodes: none yet.`;
  }

  return [
    `Zone: ${zoneId}`,
    `Canvas nodes: ${nodes.length}`,
    "",
    nodes.map((node, index) => compactNode(node, index + 1)).join("\n\n"),
  ].join("\n");
}

export function compactNode(node: CanvasNode, index?: number) {
  const prefix = index ? `${index}. ` : "";
  const parts = [
    `${prefix}${node.type.toUpperCase()} node`,
    `id: ${node.id}`,
    `position: (${Math.round(node.x)}, ${Math.round(node.y)})`,
    `content: ${contentToText(node)}`,
  ];

  return parts.join("\n");
}

export function contentToText(node: CanvasNode) {
  if (node.type === "text") {
    const content = node.content as TextNodeContent;
    return content.text || "(empty text card)";
  }

  if (node.type === "image") {
    const content = node.content as ImageNodeContent;
    return [
      `fileName=${content.fileName || "(untitled image)"}`,
      `altText=${content.altText || "(no alt text)"}`,
      `url=${content.url || "(no url)"}`,
      "visualContent=(image understanding is not implemented yet)",
    ].join("; ");
  }

  if (node.type === "link") {
    const content = node.content as LinkNodeContent;
    return [
      `title=${content.title || "(untitled link)"}`,
      `url=${content.url || "(no url)"}`,
      `note=${content.note || "(no note)"}`,
    ].join("; ");
  }

  if (node.type === "person") {
    const content = node.content as PersonNodeContent;
    return [
      `name=${content.name || "(unnamed person)"}`,
      `role=${content.role || "(no role)"}`,
      `context=${content.context || "(no context)"}`,
      `notes=${content.notes || "(no notes)"}`,
    ].join("; ");
  }

  return JSON.stringify(node.content);
}
