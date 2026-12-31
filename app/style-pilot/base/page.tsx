import { BaseGallery } from "@/components/application/docs/base-gallery";
import { StylePilot } from "@/components/application/docs/style-pilot";

export const metadata = { title: "基础组件 · FanoQuench UI 设计风格试点" };

export default function BasePage() {
  return <StylePilot gallery><BaseGallery /></StylePilot>;
}
