import { fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import { Platform, ProjectType } from "./project/project";
import { makeProject, renderSite } from "./test/renderSite";

const projectCard = (name: string) =>
  screen.getByRole("link", { name: new RegExp(name) });

describe("home page", () => {
  test("shows only visible projects", () => {
    renderSite("/", [
      makeProject({ name: "Shown Project", slug: "shown", visible: true }),
      makeProject({ name: "Hidden Project", slug: "hidden", visible: false }),
    ]);

    expect(projectCard("Shown Project")).toBeInTheDocument();
    expect(screen.queryByText(/Hidden Project/)).not.toBeInTheDocument();
  });
});

describe("everything page", () => {
  test("shows all projects, including hidden ones", () => {
    renderSite("/everything", [
      makeProject({ name: "Shown Project", slug: "shown", visible: true }),
      makeProject({ name: "Hidden Project", slug: "hidden", visible: false }),
    ]);

    expect(projectCard("Shown Project")).toBeInTheDocument();
    expect(projectCard("Hidden Project")).toBeInTheDocument();
  });
});

const filterButton = (name: string) =>
  within(
    screen.getByRole("group", { name: "Filter by project type" }),
  ).getByRole("button", { name });

const showHideButton = () => screen.getByRole("button", { name: /^Filter/ });

const shownProjectNames = () =>
  screen
    .queryAllByTestId("project-card")
    .map((card) => within(card).getByRole("heading").firstChild?.textContent)
    .map((title) => title?.trim());

const oneProjectOfEachType = [
  makeProject({
    name: "Dice Tower",
    slug: "dice-tower",
    type: ProjectType.BOARD_GAME,
  }),
  makeProject({
    name: "Space Blaster",
    slug: "space-blaster",
    type: ProjectType.DIGITAL_GAME,
  }),
  makeProject({
    name: "Task Tracker",
    slug: "task-tracker",
    type: ProjectType.SOFTWARE,
  }),
];

describe("project type filter", () => {
  test("shows all projects when no type is selected", async () => {
    renderSite("/", oneProjectOfEachType);

    await userEvent.click(showHideButton());
    expect(shownProjectNames()).toEqual([
      "Dice Tower",
      "Space Blaster",
      "Task Tracker",
    ]);
    expect(filterButton("Board Games")).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(filterButton("Digital Games")).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(filterButton("Software")).toHaveAttribute("aria-pressed", "false");
  });

  test("shows only the projects of one selected type", async () => {
    renderSite("/", oneProjectOfEachType);

    await userEvent.click(showHideButton());
    await userEvent.click(filterButton("Digital Games"));

    expect(shownProjectNames()).toEqual(["Space Blaster"]);
    expect(filterButton("Digital Games")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(window.location.search).toBe("?type=digital-game");
  });

  test("shows the projects of either of two selected types", async () => {
    renderSite("/", oneProjectOfEachType);

    await userEvent.click(showHideButton());
    await userEvent.click(filterButton("Software"));
    await userEvent.click(filterButton("Board Games"));

    expect(shownProjectNames()).toEqual(["Dice Tower", "Task Tracker"]);
  });

  test("shows all projects when all three types are selected", async () => {
    renderSite("/", oneProjectOfEachType);

    await userEvent.click(showHideButton());
    await userEvent.click(filterButton("Board Games"));
    await userEvent.click(filterButton("Digital Games"));
    await userEvent.click(filterButton("Software"));

    expect(shownProjectNames()).toEqual([
      "Dice Tower",
      "Space Blaster",
      "Task Tracker",
    ]);
  });

  test("removes a type from the filter when its button is clicked again", async () => {
    renderSite("/?type=board-game&type=software", oneProjectOfEachType);

    await userEvent.click(filterButton("Board Games"));

    expect(shownProjectNames()).toEqual(["Task Tracker"]);
    expect(filterButton("Board Games")).toHaveAttribute(
      "aria-pressed",
      "false",
    );

    await userEvent.click(filterButton("Software"));

    expect(shownProjectNames()).toEqual([
      "Dice Tower",
      "Space Blaster",
      "Task Tracker",
    ]);
    expect(window.location.search).toBe("");
  });

  test("applies the filter from a direct link", () => {
    renderSite("/?type=board-game&type=software", oneProjectOfEachType);

    expect(shownProjectNames()).toEqual(["Dice Tower", "Task Tracker"]);
    expect(filterButton("Board Games")).toHaveAttribute("aria-pressed", "true");
    expect(filterButton("Digital Games")).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(filterButton("Software")).toHaveAttribute("aria-pressed", "true");
  });

  test("ignores an unknown type in the URL", () => {
    renderSite("/?type=puzzle", oneProjectOfEachType);

    expect(shownProjectNames()).toEqual([
      "Dice Tower",
      "Space Blaster",
      "Task Tracker",
    ]);
  });

  test("keeps other query parameters", async () => {
    renderSite("/?source=newsletter", oneProjectOfEachType);

    await userEvent.click(showHideButton());
    await userEvent.click(filterButton("Software"));

    expect(window.location.search).toBe("?source=newsletter&type=software");
  });

  test("adds no browser history entry", async () => {
    renderSite("/", oneProjectOfEachType);
    await userEvent.click(showHideButton());
    const historyLength = window.history.length;

    await userEvent.click(filterButton("Software"));

    expect(window.history.length).toBe(historyLength);
  });

  test("keeps hidden projects hidden on the home page", async () => {
    renderSite("/", [
      makeProject({
        name: "Shown App",
        slug: "shown",
        type: ProjectType.SOFTWARE,
      }),
      makeProject({
        name: "Hidden App",
        slug: "hidden",
        type: ProjectType.SOFTWARE,
        visible: false,
      }),
    ]);

    await userEvent.click(showHideButton());
    await userEvent.click(filterButton("Software"));

    expect(shownProjectNames()).toEqual(["Shown App"]);
  });

  test("filters hidden projects on the everything page", async () => {
    renderSite("/everything", [
      makeProject({
        name: "Hidden App",
        slug: "hidden-app",
        type: ProjectType.SOFTWARE,
        visible: false,
      }),
      makeProject({
        name: "Hidden Game",
        slug: "hidden-game",
        type: ProjectType.DIGITAL_GAME,
        visible: false,
      }),
    ]);

    await userEvent.click(showHideButton());
    await userEvent.click(filterButton("Software"));

    expect(shownProjectNames()).toEqual(["Hidden App"]);
  });

  test("is still applied after going back from a project page", async () => {
    renderSite("/", oneProjectOfEachType);
    await userEvent.click(showHideButton());
    await userEvent.click(filterButton("Software"));
    await userEvent.click(projectCard("Task Tracker"));

    window.history.back();

    expect(
      await screen.findByRole("button", { name: "Software", pressed: true }),
    ).toBeInTheDocument();
    expect(shownProjectNames()).toEqual(["Task Tracker"]);
  });

  test("hides the type buttons at first", () => {
    renderSite("/", oneProjectOfEachType);

    expect(showHideButton()).toHaveAccessibleName("Filter");
    expect(showHideButton()).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("button", { name: "Software" }),
    ).not.toBeInTheDocument();
  });

  test("shows and then hides the type buttons with the Filter button", async () => {
    renderSite("/", oneProjectOfEachType);

    await userEvent.click(showHideButton());

    expect(showHideButton()).toHaveAttribute("aria-expanded", "true");
    expect(filterButton("Software")).toBeVisible();

    await userEvent.click(showHideButton());

    expect(showHideButton()).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("button", { name: "Software" }),
    ).not.toBeInTheDocument();
  });

  test("shows the type buttons at first on a filtered direct link", () => {
    renderSite("/?type=software", oneProjectOfEachType);

    expect(showHideButton()).toHaveAttribute("aria-expanded", "true");
    expect(filterButton("Software")).toBeVisible();
  });

  test("keeps the list filtered when the type buttons are hidden", async () => {
    renderSite("/?type=software", oneProjectOfEachType);

    await userEvent.click(showHideButton());

    expect(shownProjectNames()).toEqual(["Task Tracker"]);
    expect(showHideButton()).toHaveAccessibleName(/^Filter ?, active$/);
    expect(window.location.search).toBe("?type=software");
  });

  test("does not change the screenshot of a project that stays shown", async () => {
    const random = vi.spyOn(Math, "random").mockReturnValue(0);
    onTestFinished(() => random.mockRestore());
    renderSite("/", [
      makeProject({
        name: "Task Tracker",
        type: ProjectType.SOFTWARE,
        screenshots: [{ url: "/first.png" }, { url: "/second.png" }],
      }),
    ]);
    random.mockReturnValue(0.99);

    await userEvent.click(showHideButton());
    await userEvent.click(filterButton("Software"));

    expect(screen.getByAltText("Task Tracker")).toHaveAttribute(
      "src",
      "/first.png",
    );
  });
});

describe("project card", () => {
  test("opens the project's details page", async () => {
    renderSite("/", [makeProject({ name: "Card Game", slug: "card-game" })]);

    await userEvent.click(projectCard("Card Game"));

    expect(window.location.pathname).toBe("/project/card-game");
    expect(
      screen.getByRole("heading", { level: 1, name: "Card Game" }),
    ).toBeInTheDocument();
  });

  test("shows the name, year, and description", () => {
    renderSite("/", [
      makeProject({
        name: "Card Game",
        year: 2020,
        description: "Match the cards.",
      }),
    ]);

    const card = projectCard("Card Game");
    expect(within(card).getByText(/Card Game \(2020\)/)).toBeInTheDocument();
    expect(within(card).getByText("Match the cards.")).toBeInTheDocument();
  });

  test("leaves out the year when the project has none", () => {
    renderSite("/", [makeProject({ name: "Card Game", year: undefined })]);

    expect(within(projectCard("Card Game")).queryByText(/\(/)).toBeNull();
  });

  test("names each platform icon", () => {
    renderSite("/", [
      makeProject({
        name: "Card Game",
        platforms: [Platform.WINDOWS, Platform.MACOS],
      }),
    ]);

    const card = projectCard("Card Game");
    expect(
      within(card).getByRole("img", { name: "Windows" }),
    ).toBeInTheDocument();
    expect(
      within(card).getByRole("img", { name: "macOS" }),
    ).toBeInTheDocument();
  });

  test("shows a player range", () => {
    renderSite("/", [
      makeProject({ name: "Card Game", minPlayers: 2, maxPlayers: 6 }),
    ]);

    const card = projectCard("Card Game");
    expect(within(card).getByRole("img", { name: "Players" })).toBeVisible();
    expect(within(card).getByText("2-6")).toBeInTheDocument();
  });

  test("shows a minimum player count with no maximum", () => {
    renderSite("/", [makeProject({ name: "Card Game", minPlayers: 3 })]);

    expect(
      within(projectCard("Card Game")).getByText("3+"),
    ).toBeInTheDocument();
  });

  test("shows one player count when the minimum equals the maximum", () => {
    renderSite("/", [
      makeProject({ name: "Card Game", minPlayers: 1, maxPlayers: 1 }),
    ]);

    expect(within(projectCard("Card Game")).getByText("1")).toBeInTheDocument();
  });

  test("shows no player count when the project has none", () => {
    renderSite("/", [makeProject({ name: "Card Game" })]);

    expect(
      within(projectCard("Card Game")).queryByRole("img", { name: "Players" }),
    ).not.toBeInTheDocument();
  });

  test("shows the playtime and minimum age", () => {
    renderSite("/", [
      makeProject({ name: "Card Game", playtime: 30, minAge: 12 }),
    ]);

    const card = projectCard("Card Game");
    expect(
      within(card).getByRole("img", { name: "Playtime" }),
    ).toBeInTheDocument();
    expect(within(card).getByText("30m")).toBeInTheDocument();
    expect(
      within(card).getByRole("img", { name: "Minimum age" }),
    ).toBeInTheDocument();
    expect(within(card).getByText("12+")).toBeInTheDocument();
  });

  test("shows no playtime or minimum age when the project has none", () => {
    renderSite("/", [makeProject({ name: "Card Game" })]);

    const card = projectCard("Card Game");
    expect(
      within(card).queryByRole("img", { name: "Playtime" }),
    ).not.toBeInTheDocument();
    expect(
      within(card).queryByRole("img", { name: "Minimum age" }),
    ).not.toBeInTheDocument();
  });

  test("shows one of the project's screenshots", () => {
    const screenshotUrls = ["/first.png", "/second.png"];
    renderSite("/", [
      makeProject({
        name: "Card Game",
        screenshots: screenshotUrls.map((url) => ({ url })),
      }),
    ]);

    const screenshot = within(projectCard("Card Game")).getByAltText(
      "Card Game",
    );
    expect(screenshotUrls).toContain(screenshot.getAttribute("src"));
  });

  test("marks the screenshot as busy until it loads", () => {
    renderSite("/", [
      makeProject({ name: "Card Game", screenshots: [{ url: "/shot.png" }] }),
    ]);
    const screenshot = within(projectCard("Card Game")).getByAltText(
      "Card Game",
    );
    expect(screenshot).toHaveAttribute("aria-busy", "true");

    fireEvent.load(screenshot);

    expect(screenshot).toHaveAttribute("aria-busy", "false");
  });

  test("shows no screenshot when the project has none", () => {
    renderSite("/", [makeProject({ name: "Card Game", screenshots: [] })]);

    expect(
      within(projectCard("Card Game")).queryByAltText("Card Game"),
    ).not.toBeInTheDocument();
  });
});
