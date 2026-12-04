"use client";

import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { apiVersion, dataset, projectId } from "./src/sanity/env";
import { schemaTypes } from "./src/sanity/schemaTypes";
import { structure } from "./src/sanity/structure";
import { quizTool } from "./src/sanity/tools/quiz-tool";

export default defineConfig({
  basePath: "/atmint-gk",
  name: "gk-bekasi",
  title: "GK Bekasi CMS",
  projectId,
  dataset,
  schema: { types: schemaTypes },
  document: {
    // "quizCopy" is a single fixed document, attempts only come from the site,
    // and quizzes are created from the "Quiz" tool so their ids stay private.
    newDocumentOptions: (options) =>
      options.filter((o) => !["quiz", "quizCopy", "quizAttempt"].includes(o.templateId)),
    actions: (actions, { schemaType }) => {
      if (schemaType === "quizCopy") {
        return actions.filter((a) => a.action === "publish" || a.action === "discardChanges");
      }
      return schemaType === "quiz" ? actions.filter((a) => a.action !== "duplicate") : actions;
    },
  },
  tools: [quizTool],
  plugins: [structureTool({ structure }), visionTool({ defaultApiVersion: apiVersion })],
});
