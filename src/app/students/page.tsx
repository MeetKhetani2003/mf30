import React from "react";
import StudentRegistrationFlow from "@/components/student/StudentRegistrationFlow";

export const metadata = {
  title: "Student Registration & Exam Slots (9th, 18th, 27th @ 5:00 PM IST)",
  description:
    "Register for the Mission-3F Road Safety Digital Exam (Class 6th to College, Graduate & Non-Graduate), watch the orientation video, and pick your fixed monthly batch on the 9th, 18th, or 27th at 5:00 PM IST. Top 10 scorers win a free ISI helmet.",
};

export default function StudentsPage() {
  const examSchema = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: "Mission-3F Monthly Road Safety Digital Examination",
    description:
      "Monthly 30-MCQ digital road safety assessment held on the 9th, 18th, and 27th of every month at 5:00 PM IST. Top 10 winners in each batch win an official ISI Safety Helmet.",
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    organizer: {
      "@type": "NGO",
      name: "Mahal Welfare Society",
      url: "https://mission3f.org",
    },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: "https://mission3f.org/students",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(examSchema) }}
      />
      <StudentRegistrationFlow />
    </>
  );
}
