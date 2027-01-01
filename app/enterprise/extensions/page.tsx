import { Suspense } from "react";
import { ExtensionRecords } from "@/components/application/enterprise/extension-records";
import { LoadingState } from "@/components/base/feedback/feedback";

export default function Page() {
  return <Suspense fallback={<LoadingState />}><ExtensionRecords /></Suspense>;
}
