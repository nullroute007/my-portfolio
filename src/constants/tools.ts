export type Tool = {
  slug: string;
  name: string;
  short: string;
  runtime: string;
  summary: string;
  points: string[];
};

export const tools: Tool[] = [
  {
    slug: "pdf-compressor",
    name: "Kibi — PDF & Image Compressor",
    short: "Kibi",
    runtime: "Browser-only",
    summary:
      "Compress a PDF or an image to a file size you choose, right in your browser. Nothing is uploaded.",
    points: ["Target size in KB", "PDF, JPG, PNG and WebP", "Files never leave your device"],
  },
  {
    slug: "photo-studio",
    name: "NADRA / PPSC Photo Studio",
    short: "Photo Studio",
    runtime: "Browser-only",
    summary:
      "Crop a portrait to the exact pixel size and file size an application form asks for.",
    points: ["Presets with editable size and KB limit", "Pan and zoom to frame the face", "Exports a JPG under your limit"],
  },
];

export const getTool = (slug: string) => tools.find((t) => t.slug === slug);