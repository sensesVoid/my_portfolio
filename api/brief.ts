import { web3FormHandler } from "./_web3form";

export default web3FormHandler({
  required: ["name", "email", "business", "message"],
  subject: (body) => `New GenUI brief: ${body.business}`,
  notConfigured: "Brief form not configured",
  failed: "Failed to send brief",
  fields: (body) => ({
    from_name: body.name,
    name: body.name,
    email: body.email,
    company: body.company || "",
    business: body.business,
    budget: body.budget || "",
    timeline: body.timeline || "",
    concept: body.concept,
    message: body.message,
    replyto: body.email,
  }),
});
