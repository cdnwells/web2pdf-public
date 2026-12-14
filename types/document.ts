import type { ReactNode } from "react";

export type DocumentPage = {
  id: string;
  render: () => ReactNode;
};

export type DocumentRecord = {
  id: string;
  title: string;
  summary: string;
  updatedAt: string;
  pages: DocumentPage[];
  content?: string;
};
