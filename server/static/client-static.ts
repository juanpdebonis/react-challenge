import fs from "node:fs";
import path from "node:path";
import type { Express } from "express";
import express from "express";

export function registerClientStatic(app: Express) {
  const clientDistPath = path.resolve(process.cwd(), "client/dist");
  const indexPath = path.join(clientDistPath, "index.html");

  if (!fs.existsSync(indexPath)) {
    return;
  }

  app.use(express.static(clientDistPath));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/")) {
      return next();
    }

    return res.sendFile(indexPath);
  });
}
