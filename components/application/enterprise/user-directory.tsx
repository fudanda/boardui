"use client";
import type { ReactNode } from "react";
import { RiBarChartLine } from "@remixicon/react";
import { Accordion, AccordionItem } from "@/components/base/accordion/accordion";
import { PageContainer, ScrollRegion } from "@/components/application/page-layout/page-container";
import { MasterDetailLayout, type MasterDetailLayoutProps } from "@/components/application/page-layout/master-detail-layout";
import { NavListPanel, type NavListPanelProps } from "@/components/application/page-layout/nav-list-panel";
import { SectionNavigation, type SectionNavigationProps } from "@/components/application/page-layout/section-navigation";

// The enterprise template owns the panel layout. Consumers supply data and guards.
export function UserDirectory({ title, titleExtra, toolbar, list, guard, ...detail }: Omit<MasterDetailLayoutProps, "master"> & {
  title: string; titleExtra?: ReactNode; toolbar?: ReactNode;
  list: Omit<NavListPanelProps, "selectedKey" | "onSelectionChange">;
  guard?: (proceed: () => void) => void;
}) {
  return <PageContainer title={title} titleExtra={titleExtra} scroll="panels" toolbar={toolbar}>
    <MasterDetailLayout compactBackLabel={detail.defaultCompactDetailOpen ? list.title : undefined} {...detail} master={open =>
      <NavListPanel pageSize={6} {...list} selectedKey={detail.selectedKey} onSelectionChange={id => {
        if (id !== detail.selectedKey && guard) guard(() => open(id));
        else open(id);
      }} />} />
  </PageContainer>;
}

export function UserDirectoryContent({ label, children, sections = [], summaryLabel }: {
  label: string; children: ReactNode; sections?: SectionNavigationProps["sections"];
  /** Keep the list first and disclose secondary metrics as a group below it. */
  summaryLabel?: string;
}) {
  if (summaryLabel) return <div className="flex h-full min-w-0 flex-col">
    <ScrollRegion label={label} className="p-2">
      <div className="grid min-w-0 grid-cols-1 gap-2">
        {children}
        {sections.length > 0 && <Accordion className="px-2">
          <AccordionItem id="summary" title={summaryLabel} icon={RiBarChartLine}>
            <div className="grid gap-4">
              {sections.map(section => <section key={section.id}>
                {!section.hideHeading && <h4 className="mb-2 text-body-medium text-text-primary">{section.label}</h4>}
                {section.content}
              </section>)}
            </div>
          </AccordionItem>
        </Accordion>}
      </div>
    </ScrollRegion>
  </div>;
  return <SectionNavigation sections={[
    { id: "users", label, hideHeading: true, content: <div className="grid min-w-0 grid-cols-1 gap-3">{children}</div> },
    ...sections,
  ]} />;
}
