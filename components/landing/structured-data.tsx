"use client";

import { useEffect } from "react";
import projectsData from "@/mock/projects.json";

export default function StructuredData() {
  useEffect(() => {
    // Create structured data for SEO
    const structuredData = {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "1Fund",
      description:
        "Platform connecting innovative founders with forward-thinking investors. Invest in startups and grow with them.",
      url: typeof window !== "undefined" ? window.location.origin : "",
      logo:
        typeof window !== "undefined"
          ? `${window.location.origin}/logo.png`
          : "",
      sameAs: [
        "https://twitter.com/1fund",
        "https://linkedin.com/company/1fund",
        "https://facebook.com/1fund",
      ],
    };

    // Create structured data for startups
    const startupsData = {
      "@context": "https://schema.org",
      "@type": "ItemList",
      itemListElement: projectsData.map((project: any, index: number) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "Organization",
          name: project.name,
          description: project.shortDescription,
          funding: {
            "@type": "MonetaryAmount",
            currency: "UZS",
            value: project.fundingGoal,
          },
          category: project.category,
        },
      })),
    };

    // Add structured data to page
    const script1 = document.createElement("script");
    script1.type = "application/ld+json";
    script1.id = "organization-structured-data";
    script1.text = JSON.stringify(structuredData);
    document.head.appendChild(script1);

    const script2 = document.createElement("script");
    script2.type = "application/ld+json";
    script2.id = "startups-structured-data";
    script2.text = JSON.stringify(startupsData);
    document.head.appendChild(script2);

    // Cleanup
    return () => {
      const existing1 = document.getElementById("organization-structured-data");
      const existing2 = document.getElementById("startups-structured-data");
      if (existing1) existing1.remove();
      if (existing2) existing2.remove();
    };
  }, []);

  return null;
}



