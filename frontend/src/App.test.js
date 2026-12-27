import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "./App";

const jsonResponse = (body) => ({
  ok: true,
  status: 200,
  headers: { get: () => "application/json" },
  json: async () => body,
  text: async () => JSON.stringify(body),
  clone() {
    return this;
  },
});

describe("application shell", () => {
  beforeEach(() => {
    localStorage.clear();
    global.fetch = jest.fn(() => Promise.resolve(jsonResponse([])));
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test(
    "renders the home experience and loads the live menu preview",
    async () => {
      render(
        <MemoryRouter initialEntries={["/"]}>
          <App />
        </MemoryRouter>
      );

      expect(
        await screen.findByRole(
          "heading",
          { name: /Good food\. Good company\./i },
          { timeout: 15000 }
        )
      ).toBeInTheDocument();
      expect(
        await screen.findByText(/New dishes are on the way/i)
      ).toBeInTheDocument();
      const request = global.fetch.mock.calls[0][0];
      expect(request.url).toContain("/api/menus");
      expect(request.credentials).toBe("include");
    },
    20000
  );

  test("shows a helpful not-found page for unknown routes", async () => {
    render(
      <MemoryRouter initialEntries={["/definitely-not-a-page"]}>
        <App />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole("heading", { name: /This page is off the menu/i })
    ).toBeInTheDocument();
  });
});
