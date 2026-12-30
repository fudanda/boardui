"use client";

import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { Accordion, AccordionItem } from "@/components/base/accordion/accordion";

/** The gallery tile: the contained FAQ with its first answer open, scaled to the card. */
export function AccordionPreviewCard() {
  const t = useTranslate();
  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
      <Accordion
        variant="contained"
        indicator="plus"
        defaultExpandedKeys={["billing"]}
        className="w-[360px] shrink-0 scale-[0.74]"
      >
        <AccordionItem id="billing" title={t("How does billing work?")}>
          <p>{t("Plans are billed monthly for every active seat.")}</p>
        </AccordionItem>
        <AccordionItem id="plans" title={t("Can I change plans later?")}>
          <p>{t("Upgrades apply right away.")}</p>
        </AccordionItem>
        <AccordionItem id="data" title={t("What happens to my data?")}>
          <p>{t("It stays readable for 30 days.")}</p>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
