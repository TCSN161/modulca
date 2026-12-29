"use client";

import FloatingAIButton from "@/features/consultant/components/FloatingAIButton";
import FeedbackButton from "@/features/leads/components/FeedbackButton";

/**
 * "Feedback" and "Ask the AI" with their own place in the step bar (5.50). Floating in the
 * corners they covered buttons such as "Create the image" and "Print the sheet".
 * Phones have no room up there: "Feedback" sits in MobileStepFooter (`data-step-help-phone`),
 * the AI link in the bottom bar. On pages without these bars the floating pair from the
 * project layout shows instead; it hides itself when it finds one of the two markers.
 */
export default function StepHelp() {
  return (
    <div data-step-help className="mr-3 hidden shrink-0 items-center gap-1.5 print:hidden md:flex">
      <FeedbackButton docked />
      <FloatingAIButton docked />
    </div>
  );
}
