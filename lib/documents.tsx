import type { DocumentRecord } from "@/types/document";
import {
  DocumentBody, DocumentKicker, DocumentTitle, DocumentSectionTitle,
  DocumentParagraph, DocumentCallout,
} from "@/components/documents/DocumentPrimitives";

function profile() {
  return (
    <DocumentBody>
      <div>
        <DocumentKicker>Product designer · Sample résumé</DocumentKicker>
        <DocumentTitle>Alex Morgan</DocumentTitle>
        <DocumentParagraph>alex@example.com</DocumentParagraph>
        <DocumentSectionTitle>Profile</DocumentSectionTitle>
        <DocumentParagraph>
          I design maps and wayfinding tools for people exploring unfamiliar
          places. I work with transit planners, engineers and local riders.
        </DocumentParagraph>
        <DocumentSectionTitle>Fieldwork Studio · 2023–present</DocumentSectionTitle>
        <DocumentParagraph>
          Led the redesign of a transit map for a network of 36 bus routes.
          Tested the new route labels with riders at six transfer stations.
        </DocumentParagraph>
        <DocumentSectionTitle>Northline Press · 2020–2023</DocumentSectionTitle>
        <DocumentParagraph>
          Built a shared library of print symbols and produced twelve pocket
          guides to independent bookstores and public gardens.
        </DocumentParagraph>
        <DocumentCallout title="Skills">
          Cartography, information design, accessibility testing and prototyping.
        </DocumentCallout>
      </div>
    </DocumentBody>
  );
}

function fieldNote(title: string, question: string, observation: string, action: string) {
  return function Note() {
    return (
      <DocumentBody>
        <div>
          <DocumentKicker>Fieldwork Studio · Research notes</DocumentKicker>
          <DocumentTitle>{title}</DocumentTitle>
          <DocumentSectionTitle>Research question</DocumentSectionTitle>
          <DocumentParagraph>{question}</DocumentParagraph>
          <DocumentSectionTitle>What we observed</DocumentSectionTitle>
          <DocumentParagraph>{observation}</DocumentParagraph>
          <DocumentCallout title="Next experiment">{action}</DocumentCallout>
        </div>
      </DocumentBody>
    );
  };
}

export const documents: DocumentRecord[] = [
  {
    id: "profile",
    title: "Alex Morgan",
    summary: "A one-page résumé for a fictional product designer.",
    updatedAt: "2026-03-12",
    pages: [{ id: "resume", render: profile }],
  },
  {
    id: "wayfinding",
    title: "Finding the right bus",
    summary: "Two field notes on how riders navigate a transfer station.",
    updatedAt: "2026-03-10",
    pages: [
      {
        id: "signs",
        render: fieldNote(
          "Reading the signs",
          "Can first-time riders find the right platform before reaching the stairs?",
          "Riders looked for the destination first. The overhead sign showed only route numbers, so most people stopped at the map beside the stairs.",
          "Pair each route number with its final stop and count how often riders double back.",
        ),
      },
      {
        id: "maps",
        render: fieldNote(
          "Orienting the map",
          "How do riders decide which way to turn after leaving the lift?",
          "The map faced north while the lift opened to the south. Riders rotated their phones to match the street before choosing an exit.",
          "Align the map with the view from the lift and mark the nearest visible landmark.",
        ),
      },
    ],
  },
];
