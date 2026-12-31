"use client";

import { Component, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { ComponentDetail } from "@/components/application/docs/component-detail";
import { WorkspaceProvider } from "@/components/application/team-settings/workspace";
import { useAppearance } from "@/components/foundations/appearance/provider";
import { setSiteLocale } from "@/components/foundations/language/language";
// PAGES

const pages = { /* routes */ };
const cases = [/* cases */];

class Boundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    return this.state.error ? <output id="matrix-error">{String(this.state.error)}</output> : this.props.children;
  }
}

export default function Matrix() {
  const appearance = useAppearance();
  const [sample, setSample] = useState(null);
  useEffect(() => {
    window.matrix = {
      cases,
      configure(preset, mode, lang) {
        flushSync(() => {
          setSample(null);
          setSiteLocale(lang);
          appearance.change({ preset, mode, motion: "reduced" });
        });
      },
      mount(index) {
        flushSync(() => setSample(index === null ? null : { index }));
      },
    };
    return () => { delete window.matrix; };
  }, [appearance]);
  if (!sample) return null;
  const [slug, variant] = cases[sample.index];
  const Page = pages[slug];
  const doc = { path: slug, source: "", props: [], snippets: { [variant]: variant } };
  return <Boundary key={sample.index}>
    {Page ? <WorkspaceProvider><Page /></WorkspaceProvider> :
      <ComponentDetail slug={slug} doc={doc} />}
  </Boundary>;
}
