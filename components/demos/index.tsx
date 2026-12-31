import type { ReactNode } from "react";
import type { Tool } from "@/lib/resume";
import { Caresum } from "./Caresum";
import { CoolTools } from "./CoolTools";
import { Gatekeeper } from "./Gatekeeper";
import { ReviewOp } from "./ReviewOp";
import { Space7 } from "./Space7";

/** Which demo belongs to which project, matched by project name. Other projects render as text. */
export const DEMOS: Record<string, (tools: Tool[]) => ReactNode> = {
  Gatekeeper: () => <Gatekeeper />,
  CARESUM: () => <Caresum />,
  "ReviewOp + FACET": () => <ReviewOp />,
  "Cool Tools": (tools) => <CoolTools tools={tools} />,
  Space7: () => <Space7 />,
};
