export type LeadPayload = {
  originPort: "MIA" | "TPA" | "JAX" | "";
  destinationCountry: string;
  destinationPort: string;
  cargoStatus: "empty" | "loaded" | "";
  equipment: string;
  quantity: string;
  commodity: string;
  weightKg: string;
  hazardous: "no" | "yes";
  readyDate: string;
  inlandPickup: "no" | "yes";
  pickupCity: string;
  notes: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  preferred: "whatsapp" | "phone" | "email";
  lang: "en" | "es";
};

export type LeadStatus = "new" | "contacted" | "quoted" | "closed";

export type StoredLead = LeadPayload & {
  id: string;
  reference: string;
  status: LeadStatus;
  createdAt: string;
  opsNote?: string;
  nextContactAt?: string;
  opsNoteBy?: string;
  opsNoteAt?: string;
};

export const emptyLead = (): LeadPayload => ({
  originPort: "",
  destinationCountry: "",
  destinationPort: "",
  cargoStatus: "",
  equipment: "",
  quantity: "1",
  commodity: "",
  weightKg: "",
  hazardous: "no",
  readyDate: "",
  inlandPickup: "no",
  pickupCity: "",
  notes: "",
  companyName: "",
  contactName: "",
  email: "",
  phone: "",
  preferred: "whatsapp",
  lang: "en",
});
