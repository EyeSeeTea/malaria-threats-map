import React from "react";
import {
    AEDES,
    ANOPHELES,
    DENGUE,
    DISEASE_WITHOUT_VECTOR_GENUS,
    MALARIA,
} from "../../../../domain/entities/__fixtures__/studyValues";
import { DIAGNOSIS_THEME, INVASIVE_THEME, PREVENTION_THEME } from "../../../store/__fixtures__/filtersFixtures";
import { setThemeAction } from "../../../store/actions/base-actions";
import { setInvasiveDisease } from "../../../store/actions/invasive-actions";
import { REPORTING_FORM_ENGLISH } from "../../../types/__fixtures__/translationFixtures";
import { click, findLinkByText, Language, readRendered } from "../../__fixtures__/renderFixtures";
import Legend, { showsLegendNotice } from "../Legend";

const SHARE_DATA_PAGE = "/share-data";

type VectorOccurrenceTexts = Readonly<{
    description: string | null;
    notice: Readonly<{ text: string | null; href: string | null }> | undefined;
}>;

/**
 * The texts of the expanded Vector occurrence legend that name the mosquito: the emphasised part of its
 * description, and its notice read through the notice link.
 */
function readVectorOccurrenceTexts(disease: string, language: Language, linkText: string): VectorOccurrenceTexts {
    const actions = [setThemeAction(INVASIVE_THEME), setInvasiveDisease(disease)];

    return readRendered(<Legend />, { actions, language }, container => {
        const expandButton = container.querySelector("button");
        if (expandButton) click(expandButton);

        const link = findLinkByText(container, linkText);
        const notice = link?.parentElement;

        return {
            description: container.querySelector("strong")?.textContent ?? null,
            notice: link && notice ? { text: notice.textContent, href: link.getAttribute("href") } : undefined,
        };
    });
}

describe("Legend", () => {
    describe("showsLegendNotice", () => {
        it("shows the notice on the diagnosis maps, which are always on malaria", () => {
            expect(showsLegendNotice(DIAGNOSIS_THEME, MALARIA)).toBe(true);
        });

        it("shows the notice on the invasive map while no disease is set, as the map does today", () => {
            expect(showsLegendNotice(INVASIVE_THEME, undefined)).toBe(true);
        });

        it("shows the notice on the invasive map for malaria", () => {
            expect(showsLegendNotice(INVASIVE_THEME, MALARIA)).toBe(true);
        });

        it("shows the notice on the invasive map for dengue", () => {
            expect(showsLegendNotice(INVASIVE_THEME, DENGUE)).toBe(true);
        });

        it("hides the notice on the invasive map for a disease with no genus declared", () => {
            expect(showsLegendNotice(INVASIVE_THEME, DISEASE_WITHOUT_VECTOR_GENUS)).toBe(false);
        });

        it("hides the notice on the other themes", () => {
            expect(showsLegendNotice(PREVENTION_THEME, MALARIA)).toBe(false);
        });
    });

    describe("the Vector occurrence texts that name the mosquito", () => {
        const cases = [
            {
                language: "en",
                disease: MALARIA,
                genus: ANOPHELES,
                linkText: REPORTING_FORM_ENGLISH,
                description: "Anopheles mosquitoes",
                notice: "Please report the detection of invasive Anopheles vector species using this reporting form.",
            },
            {
                language: "en",
                disease: DENGUE,
                genus: AEDES,
                linkText: REPORTING_FORM_ENGLISH,
                description: "Aedes mosquitoes",
                notice: "Please report the detection of invasive Aedes vector species using this reporting form.",
            },
            {
                language: "es",
                disease: DENGUE,
                genus: AEDES,
                linkText: "formulario de notificación",
                description: "vigilancia de vectores de mosquitos Aedes",
                notice: "Informe la detección de especies de vectores invasoras de Aedes mediante este formulario de notificación.",
            },
            {
                language: "fr",
                disease: DENGUE,
                genus: AEDES,
                linkText: "formulaire de signalement",
                description: "surveillance vectorielle des moustiques Aedes",
                notice: "Veuillez signaler la détection d'espèces vectrices Aedes envahissantes en utilisant ce formulaire de signalement.",
            },
        ] as const;

        cases.forEach(({ language, disease, genus, linkText, description, notice }) => {
            it(`name ${genus} for ${disease}, in ${language}, and the notice links to the Share data page`, () => {
                expect(readVectorOccurrenceTexts(disease, language, linkText)).toEqual({
                    description,
                    notice: { text: notice, href: SHARE_DATA_PAGE },
                });
            });
        });

        it("hide the notice for a disease with no genus declared", () => {
            expect(
                readVectorOccurrenceTexts(DISEASE_WITHOUT_VECTOR_GENUS, "en", REPORTING_FORM_ENGLISH).notice
            ).toBeUndefined();
        });
    });
});
