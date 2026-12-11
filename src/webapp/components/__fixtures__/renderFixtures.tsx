import React from "react";
import ReactDOM from "react-dom";
import { act } from "react-dom/test-utils";
import { AnyAction, createStore } from "redux";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import i18next, { i18n } from "i18next";
import { I18nextProvider, initReactI18next } from "react-i18next";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import createRootReducer from "../../store/reducers";
import { createStateAfter } from "../../store/__fixtures__/stateFixtures";
import en from "../../translations/en/translations.json";
import es from "../../translations/es/translations.json";
import fr from "../../translations/fr/translations.json";

const languages = ["en", "es", "fr"] as const;

export type Language = typeof languages[number];

const translationsByLanguage: Readonly<Record<Language, object>> = { en, es, fr };

/** An i18next instance with the app's translation files, in the language. */
function createI18n(language: Language): i18n {
    const instance = i18next.createInstance();
    const resources = Object.fromEntries(
        languages.map(lng => [lng, { translation: translationsByLanguage[lng] }] as const)
    );

    instance.use(initReactI18next).init({
        lng: language,
        resources,
        interpolation: { escapeValue: false },
        initImmediate: false,
    });

    return instance;
}

/**
 * Renders the component as the app does (MUI theme, the store state after the actions, the app's
 * translations in the language, a router), passes the rendered DOM to read, and unmounts it.
 */
export function readRendered<T>(
    element: React.ReactElement,
    options: Readonly<{ actions: ReadonlyArray<AnyAction>; language: Language }>,
    read: (container: HTMLElement) => T
): T {
    const store = createStore(createRootReducer(), createStateAfter(options.actions));
    const container = document.body.appendChild(document.createElement("div"));

    act(() => {
        ReactDOM.render(
            <ThemeProvider theme={createTheme()}>
                <Provider store={store}>
                    <I18nextProvider i18n={createI18n(options.language)}>
                        <MemoryRouter>{element}</MemoryRouter>
                    </I18nextProvider>
                </Provider>
            </ThemeProvider>,
            container
        );
    });

    try {
        return read(container);
    } finally {
        ReactDOM.unmountComponentAtNode(container);
        container.remove();
    }
}

/** Clicks the element, letting React apply what follows. */
export function click(element: Element): void {
    act(() => {
        element.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
}

/** The link whose text is the given one, or undefined when the container has none. */
export function findLinkByText(container: HTMLElement, text: string): HTMLAnchorElement | undefined {
    return Array.from(container.querySelectorAll("a")).find(link => link.textContent === text);
}
