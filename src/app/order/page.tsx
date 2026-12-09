import { PortalGateMessage } from "@/components/PortalGateMessage";

export const dynamic = "force-dynamic";

export default function OnlineOrderGatePage() {
  return <PortalGateMessage variant="SCAN_QR_REQUIRED" />;
}
