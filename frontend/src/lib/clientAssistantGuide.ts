export type AssistantAction = { label: string; href: string };
export type ClientGuide = { answer: string; actions: AssistantAction[] };

/** Navigation guidance for common visitor tasks. Uses existing website routes. */
export function getClientGuide(question: string, pathname: string, previousTopic = ""): ClientGuide | null {
  const q = question.toLowerCase().trim();
  const jobs = /\b(job|jobs|vacancy|vacancies|recruitment|hiring)\b/.test(q);
  const apply = /\b(apply|application|applications|applying|register)\b/.test(q);
  const results = /\b(result|results|marks|score)\b/.test(q);
  const admit = /\b(admit|hall ticket|call letter)\b/.test(q);
  const unclear = /^(how|how do i|how do i apply|where|where do i apply|help|what next|continue)[?!. ]*$/.test(q);
  const topic = jobs ? "jobs" : results ? "results" : admit ? "admit" :
    apply && pathname.startsWith("/jobs") ? "jobs" : unclear ? previousTopic : "";
  if ((jobs && apply) || (topic === "jobs" && (apply || unclear))) {
    return {
      answer: "To apply for a job, open Government Jobs or IT & Tech Jobs, select a listing and read its eligibility and closing date. Use the official application link on the listing to submit your application. You can track your progress in My Applications. Which job or qualification are you looking for?",
      actions: [
        { label: "Government jobs", href: "/jobs" },
        { label: "IT & Tech jobs", href: "/jobs/it" },
        { label: "My applications", href: "/student/my-applications" },
      ],
    };
  }
  if (jobs && /\b(find|browse|show|latest|new|search|list|openings|available)\b/.test(q)) {
    return {
      answer: "Browse the jobs directory and choose a category. Open a listing to check the qualification, location and last date on the official notice. What qualification or state should I help you look for?",
      actions: [{ label: "All jobs", href: "/jobs" }, { label: "Government jobs", href: "/jobs/government" }, { label: "Latest jobs", href: "/jobs/latest" }],
    };
  }
  if (/\b(save|saved|bookmarked|bookmark)\b/.test(q) && /\b(job|jobs|items)\b/.test(q)) {
    return {
      answer: "Open a job listing and use Save to keep it for later. You can find saved jobs in your student area.",
      actions: [{ label: "Saved jobs", href: "/jobs/saved" }],
    };
  }
  if (/\b(study resources|study material|study plan|study help)\b/.test(q) && /\b(find|where|how|show|open|help)\b/.test(q)) {
    return {
      answer: "Use Study Help to find learning resources. Tell me your exam and the time you have available if you want help making a study plan.",
      actions: [{ label: "Study resources", href: "/school" }, { label: "Explore exams", href: "/apply" }],
    };
  }
  if (/\b(calendar|timetable|schedule|reminder|reminders|deadline|deadlines)\b/.test(q) && /\b(find|where|how|show|open|set|my|see)\b/.test(q)) {
    return {
      answer: "Open your student calendar to review exam dates and deadlines. Add your exam in My Exams to keep its dates together. Which exam are you planning for?",
      actions: [{ label: "Student calendar", href: "/student/calendar" }, { label: "My exams", href: "/student/my-exams" }],
    };
  }
  if (!/\b(upsc|ssc|neet|jee|cgl|chsl|gate|cat)\b/.test(q) && /\b(exam|exams|examination)\b/.test(q) && /\b(find|browse|show|explore|available|qualification|eligible|apply)\b/.test(q)) {
    return {
      answer: "Explore the exam directory and open an exam to review its official eligibility notice. Tell me your qualification and preferred exam type so I can help narrow the options.",
      actions: [{ label: "Explore exams", href: "/apply" }, { label: "My exams", href: "/student/my-exams" }],
    };
  }
  if (results && /\b(check|find|see|where|how|latest|my)\b/.test(q)) {
    return {
      answer: "Open Results and search for your exam or board. Select the matching announcement and follow the official result portal link. Keep your roll number ready for the board's website.",
      actions: [{ label: "Browse results", href: "/results" }, { label: "Result updates", href: "/updates/results" }],
    };
  }
  if (admit && /\b(download|find|where|how|my|check)\b/.test(q)) {
    return {
      answer: "Open Hall Tickets and look for your examination. Use the official board portal linked on the listing to check availability and download your admit card.",
      actions: [{ label: "Hall tickets", href: "/hall-tickets" }],
    };
  }
  if (/^(hi|hello|hey|namaste)[!. ]*$/.test(q)) {
    return {
      answer: "Namaste! I can help you find jobs, apply through official portals, check results or explore exams. What would you like to do?",
      actions: [{ label: "Browse jobs", href: "/jobs" }, { label: "Explore exams", href: "/apply" }, { label: "Check results", href: "/results" }],
    };
  }
  return null;
}
