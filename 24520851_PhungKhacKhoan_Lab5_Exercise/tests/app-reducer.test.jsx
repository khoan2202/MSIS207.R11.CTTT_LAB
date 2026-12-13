import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { appReducer, initialState } from "../src/context/appReducer.js";
import { AppProvider, useAppDispatch, useAppState } from "../src/context/AppProvider.jsx";
import ThemeToggle from "../src/components/ThemeToggle.jsx";

describe("Ex 0.1 — appReducer thuần", () => {
  it("TOGGLE_THEME đổi hai chiều và không sửa state cũ", () => {
    const frozen = Object.freeze({ ...initialState });
    const light = appReducer(frozen, { type: "TOGGLE_THEME" });
    expect(light.theme).toBe("light");
    expect(appReducer(light, { type: "TOGGLE_THEME" }).theme).toBe("dark");
    expect(frozen.theme).toBe("dark");
  });

  it("đổi bộ lọc hoặc từ khóa đưa về trang 1; giá trị không đổi trả về đúng object cũ", () => {
    const s = { ...initialState, currentPage: 3 };
    expect(appReducer(s, { type: "SET_FILTER", payload: "Himass" })).toMatchObject({ filterTag: "Himass", currentPage: 1 });
    expect(appReducer(s, { type: "SET_SEARCH", payload: "x" }).currentPage).toBe(1);
    expect(appReducer(s, { type: "SET_PAGE", payload: 3 })).toBe(s);
  });

  it("action lạ thì báo lỗi, không im lặng", () => {
    expect(() => appReducer(initialState, { type: "TYPO" })).toThrow(/TYPO/);
  });
});

describe("Ex 0.1 — Split Context", () => {
  it("component chỉ dùng dispatch không render lại khi state đổi", async () => {
    let dispatchOnly = 0;
    let reader = 0;
    let send;
    const DispatchOnly = () => { dispatchOnly += 1; send = useAppDispatch(); return null; };
    const Reader = () => { reader += 1; return <p>Trang {useAppState().currentPage}</p>; };
    render(<AppProvider><DispatchOnly /><Reader /></AppProvider>);
    const before = reader;
    await act(async () => send({ type: "SET_PAGE", payload: 2 }));
    expect(screen.getByText("Trang 2")).toBeTruthy();
    expect(reader).toBe(before + 1);
    expect(dispatchOnly).toBe(1);
  });

  it("ThemeToggle đồng bộ dataset.theme", async () => {
    localStorage.clear();
    render(<AppProvider><ThemeToggle /></AppProvider>);
    expect(document.documentElement.dataset.theme).toBe("dark");
    await userEvent.click(screen.getByRole("button", { name: /giao diện/ }));
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("dùng hook ngoài Provider thì báo lỗi rõ ràng", () => {
    const Orphan = () => { useAppState(); return null; };
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Orphan />)).toThrow(/AppProvider/);
    spy.mockRestore();
  });
});
