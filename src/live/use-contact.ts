import type { Contact } from "./contact";
import { createLiveData } from "./use-live-data";

export const useContact = createLiveData<Contact>("/api/contact");
