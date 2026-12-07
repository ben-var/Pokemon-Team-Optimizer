// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor, within, cleanup } from "@testing-library/react";
import fs from "node:fs";
import App from "./App";

beforeEach(() => {
  cleanup();
  localStorage.clear();
  history.replaceState(null, "", "/");
  vi.stubGlobal("fetch", async (url: string) => {
    const name = String(url).split("/data/")[1];
    const body = fs.readFileSync(`public/data/${name}`, "utf8");
    return new Response(body, { status: 200, headers: { "content-type": "application/json" } });
  });
  Object.assign(navigator, { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });
});

describe("app", () => {
  it("loads OU data and shows starting picks with reasons", async () => {
    render(<App />);
    await screen.findByText("Strong starting points", {}, { timeout: 5000 });
    expect(screen.getByText(/608,936 real high-ladder battles/)).toBeTruthy();
    expect(document.querySelectorAll(".suggestion").length).toBe(8);
  });

  it("builds a full team from a plain-English request without an API key", async () => {
    render(<App />);
    const input = await screen.findByLabelText("Describe the team you want", {}, { timeout: 5000 });
    fireEvent.change(input, { target: { value: "rain team that beats Kingambit, no Great Tusk" } });
    fireEvent.click(screen.getByText("Build team"));
    await waitFor(() => expect(document.querySelectorAll(".slot.member").length).toBe(6), { timeout: 8000 });
    const names = [...document.querySelectorAll(".slot.member .name")].map((n) => n.textContent);
    console.log("Built:", names.join(", "), "| rating", document.querySelector(".ring-num b")?.textContent);
    expect(names).not.toContain("Great Tusk");
    expect(screen.getByText("Keyword match")).toBeTruthy();
    expect(screen.getByText("Rain")).toBeTruthy();
    expect(screen.getByText("beats Kingambit")).toBeTruthy();
    expect(location.hash).toContain("t=");
  });

  it("adds a suggestion, exports to Showdown, and restores a team from a shared link", async () => {
    history.replaceState(null, "", "/#f=gen9ou&t=greattusk,gholdengo");
    render(<App />);
    await screen.findByText("Best next picks", {}, { timeout: 5000 });
    expect(document.querySelectorAll(".slot.member").length).toBe(2);
    const first = document.querySelector(".suggestion")!;
    fireEvent.click(within(first as HTMLElement).getByText("Add"));
    await waitFor(() => expect(document.querySelectorAll(".slot.member").length).toBe(3));
    fireEvent.click(screen.getByText("Copy for Showdown"));
    const paste = (navigator.clipboard.writeText as ReturnType<typeof vi.fn>).mock.calls[0][0] as string;
    console.log(paste.split("\n\n")[0]);
    expect(paste).toMatch(/^Great Tusk @ /);
    expect(paste).toMatch(/Ability: /);
    expect(paste.match(/^- /gm)!.length).toBe(12);
  });

  it("switches format", async () => {
    render(<App />);
    await screen.findByText("Strong starting points", {}, { timeout: 5000 });
    fireEvent.click(screen.getByText("Ubers"));
    await screen.findByText(/69,801 real high-ladder battles/, {}, { timeout: 5000 });
  });

  it("draws the meta map and adds a Pokémon from it", async () => {
    render(<App />);
    await screen.findByText("Meta map", {}, { timeout: 5000 });
    expect(screen.getByText(/cores found in OU pairings/)).toBeTruthy();
    const pelipper = document.querySelector('.map .node[aria-label="Pelipper"]')!;
    fireEvent.click(pelipper);
    const card = document.querySelector(".map-card") as HTMLElement;
    expect(within(card).getByText(/Rain · Pelipper/)).toBeTruthy();
    fireEvent.click(within(card).getByText("Add to team"));
    await waitFor(() => expect([...document.querySelectorAll(".slot.member .name")].map((n) => n.textContent)).toContain("Pelipper"));
    expect(within(document.querySelector(".map-card") as HTMLElement).getByText("On your team")).toBeTruthy();
  });
});
