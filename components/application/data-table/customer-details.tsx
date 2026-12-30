"use client";

import { Button } from "@/components/base/buttons/button";
import { Modal, ModalBody, ModalFooter, ModalHeader } from "@/components/base/modal/modal";
import { useTranslate } from "@/components/foundations/template-copy/template-copy";
import { formatPrice, type Customer } from "./customer-data";

export function CustomerDetails({ customer, close }: { customer: Customer; close: () => void }) {
  const t = useTranslate();
  const details = [
    ["Product", customer.product], ["Region", customer.region],
    ["Purchase", { completed: "Completed", processing: "Processing", waiting: "Waiting" }[customer.purchase]],
    ["Delivery", customer.status.label], ["Last updated", customer.updated],
    ["Price", formatPrice(customer.price)],
  ];
  return (
    <Modal size="sm" isOpen onOpenChange={open => { if (!open) close(); }}>
      <ModalHeader title={t(customer.name)} description={t("Customer #" + customer.id)} />
      <ModalBody>
        <dl className="flex flex-col gap-3">
          {details.map(([label, value]) => (
            <div key={label} className="flex flex-wrap justify-between gap-2">
              <dt className="text-body-regular text-text-secondary">{t(label)}</dt>
              <dd className="text-body-medium text-text-primary">{t(value)}</dd>
            </div>
          ))}
        </dl>
      </ModalBody>
      <ModalFooter><Button onClick={close}>{t("Done")}</Button></ModalFooter>
    </Modal>
  );
}
