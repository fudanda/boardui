"use client";

import { useEffect, useState } from "react";
import { DataGridExample } from "@/components/application/docs/examples/data-grid-example";
import { ImportantAlertsCard } from "@/components/application/medical/important-alerts-card";
import { PatientInfoCard } from "@/components/application/medical/patient-info-card";
import { NotificationCenterDemo } from "@/components/application/notification-center/notification-center-demo";
import { DataTableExample } from "@/components/application/data-table/data-table";
import { PilotAppearance } from "@/components/application/docs/pilot-appearance";
import { ButtonLink } from "@/components/base/buttons/button";
import { Switch } from "@/components/base/switch/switch";
import { useAppearance } from "@/components/foundations/appearance/provider";
import { DirectionProvider } from "@/components/foundations/direction/direction";

export default function GridPilot() {
  const [rtl, setRtl] = useState(false);
  const [loading, setLoading] = useState(false);
  const [changes, setChanges] = useState(0);
  const { value, change } = useAppearance();
  useEffect(() => {
    // Capture before the spreadsheet editor stops propagation. Never intercept IME keys.
    function switchLayout(event: KeyboardEvent) {
      if (!event.altKey || !event.shiftKey || event.isComposing || event.repeat) return;
      if (event.code !== "KeyD" && event.code !== "KeyS") return;
      event.preventDefault();
      event.stopPropagation();
      if (event.code === "KeyD") change({ density: value.density === "compact" ? "comfortable" : "compact" });
      else change({ preset: value.preset === "ant" ? "boardui" : "ant" });
    }
    window.addEventListener("keydown", switchLayout, true);
    return () => window.removeEventListener("keydown", switchLayout, true);
  }, [change, value]);
  return (
    <DirectionProvider locale={rtl ? "ar" : "zh-CN"}>
      <main className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6 px-4 py-6 text-text-primary sm:px-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-title-2-medium">数据表格</h1>
          <ButtonLink href="/style-pilot/base" variant="secondary">基础组件</ButtonLink>
        </header>
        <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_17rem]">
          <section className="flex min-w-0 flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-body-regular text-text-secondary">
              <p>按 <bdi dir="ltr">Alt + Shift + D</bdi> 切换全局密度，双击单元格编辑。</p>
              <span>数据变更次数 <output data-grid-changes>{changes}</output></span>
            </div>
            <DataGridExample height={396} onEdit={() => setChanges(n => n + 1)} />
          </section>
          <aside className="flex min-w-0 flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
            <h2 className="text-title-3-semibold">预览设置</h2>
            <PilotAppearance rtl={rtl} setRtl={setRtl} />
          </aside>
        </div>
        <section className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-title-3-semibold">客户表格</h2>
            <Switch isSelected={loading} onChange={setLoading}>显示加载骨架</Switch>
          </div>
          <DataTableExample pageSize={5} isLoading={loading} />
        </section>
        <section className="flex min-w-0 flex-col gap-4">
          <h2 className="text-title-3-semibold">应用卡片</h2>
          <div className="grid min-w-0 items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
            <PatientInfoCard />
            <ImportantAlertsCard />
            <NotificationCenterDemo />
          </div>
        </section>
      </main>
    </DirectionProvider>
  );
}
