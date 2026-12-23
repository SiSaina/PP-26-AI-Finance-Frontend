/** Status and display duration shared by mutation hooks and notifications. */
export type ProcessStatus = {
  id: number;
  state: "processing" | "success" | "error";
  message: string;
};

export const DISPLAY_MS = 3000;

