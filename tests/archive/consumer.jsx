import { useState } from "react";
import { createRoot } from "react-dom/client";
import { FanoQuenchUIProvider, nextPreset, useAppearance } from "@fanoquench/ui/appearance";
import { Button } from "@fanoquench/ui/button";
import { PasswordInput } from "@fanoquench/ui/input";
import "@fanoquench/ui/styles.css";

function Controls({ setLocale }) {
  const { value, change } = useAppearance();
  return (
    <main>
      <Button onClick={() => change({ preset: nextPreset(value.preset) })}>{value.preset}</Button>
      <Button onClick={() => change({ mode: value.mode === "dark" ? "light" : "dark" })}>Theme</Button>
      {["zh-CN", "en-US", "ar"].map(locale =>
        <Button key={locale} variant="secondary" onClick={() => setLocale(locale)}>{locale}</Button>
      )}
      <PasswordInput aria-label="Example" />
    </main>
  );
}

function Consumer() {
  const [locale, setLocale] = useState("zh-CN");
  return (
    <FanoQuenchUIProvider locale={locale} persist defaultValue={{ mode: "light" }}>
      <Controls setLocale={setLocale} />
    </FanoQuenchUIProvider>
  );
}

createRoot(document.getElementById("root")).render(<Consumer />);
