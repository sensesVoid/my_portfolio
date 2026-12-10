import { web3FormHandler } from "./_web3form";

export default web3FormHandler({
  required: ["name", "email", "service", "message"],
  subject: (body) => `New portfolio inquiry: ${body.service}`,
  notConfigured: "Contact form not configured",
  failed: "Failed to send message",
  fields: (body) => ({
    from_name: body.name,
    name: body.name,
    email: body.email,
    company: body.company || "",
    service: body.service,
    message: body.message,
    replyto: body.email,
  }),
});
