import { unrestrictedCloudHarnessPolicy, type CloudHarnessPolicy } from "./cloud-harness-policy";

/** Creation policy shared by the picker and direct setup links. */
export function isNewAgentAdapterAllowed(
  type: string,
  {
    cloud,
    harnessPolicy = unrestrictedCloudHarnessPolicy,
    nativeRunnerEnabled,
    runnerProvider,
  }: { cloud: boolean; harnessPolicy?: CloudHarnessPolicy; nativeRunnerEnabled: boolean; openAiDotEnabled?: boolean; museEnabled?: boolean; runnerProvider?: string;
    candidateHarnesses?: readonly { agent: "antigravity"; model: string }[] },
) {
  if (cloud && !(type === "paperclip_runner"
    ? harnessPolicy.isCloudRunnerProviderAllowed(runnerProvider ?? "codex")
    : harnessPolicy.isCloudHarnessAllowed(type))) return false;
  if (type === "paperclip_runner") {
    return nativeRunnerEnabled && ["codex", "claude_managed", "acpx", "claude"].includes(runnerProvider ?? "codex");
  }
  return type === "claude_local" || type === "codex_local";
}
