import React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { EmeraldSelectableRow } from "@/components/ui/EmeraldPrimitives";
import { WelcomeScreen } from "@/components/onboarding/WelcomeScreen";
import { WasselProvider } from "@/components/providers/WasselProvider";
import { MODULE_CATEGORIES_ORDER, MODULE_REGISTRY, getLocalizedModule } from "@/lib/modules/registry";

describe("UI Accessibility & Official Design Rules", () => {
  it("renders selected rows with green checkmark and NEVER uses strikethrough", () => {
    const onToggle = vi.fn();
    const { container } = render(
      <EmeraldSelectableRow
        selected={true}
        onToggle={onToggle}
        title="Morning medication"
        subtitle="09:00 • Health"
        stateLabel="Completed"
      />
    );

    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toHaveAttribute("aria-checked", "true");
    expect(screen.getByText("Completed")).toBeInTheDocument();
    expect(container.innerHTML).not.toContain("line-through");
  });

  it("renders Welcome screen with official slogan, copyright, and compliant branding", () => {
    const { container } = render(
      <WasselProvider>
        <WelcomeScreen />
      </WasselProvider>
    );

    expect(screen.getByText("WASSEL AI")).toBeInTheDocument();
    expect(screen.getByText("ONE ASSISTANT. YOUR ENTIRE LIFE.")).toBeInTheDocument();
    expect(screen.getByText("© 2026 WASSEL AI. All rights reserved.")).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/Made in Morocco|Born in Morocco/i);
  });

  it("localizes every module and category cleanly in English and French", () => {
    expect(MODULE_CATEGORIES_ORDER).toHaveLength(6);
    for (const mod of MODULE_REGISTRY) {
      const en = getLocalizedModule(mod, "en");
      const fr = getLocalizedModule(mod, "fr");
      expect(en.name.length).toBeGreaterThan(2);
      expect(fr.name.length).toBeGreaterThan(2);
      expect(en.category.length).toBeGreaterThan(2);
      expect(fr.category.length).toBeGreaterThan(2);
    }
  });
});
