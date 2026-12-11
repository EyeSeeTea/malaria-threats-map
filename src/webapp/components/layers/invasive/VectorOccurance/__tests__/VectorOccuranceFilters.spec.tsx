import React from "react";
import {
    AEDES,
    ANOPHELES,
    DENGUE,
    DISEASE_WITHOUT_VECTOR_GENUS,
    MALARIA,
} from "../../../../../../domain/entities/__fixtures__/studyValues";
import { setThemeAction } from "../../../../../store/actions/base-actions";
import { setInvasiveDisease } from "../../../../../store/actions/invasive-actions";
import { INVASIVE_THEME } from "../../../../../store/__fixtures__/filtersFixtures";
import { REPORTING_FORM_ENGLISH } from "../../../../../types/__fixtures__/translationFixtures";
import { findLinkByText, Language, readRendered } from "../../../../__fixtures__/renderFixtures";
import VectorOccuranceFilters from "../VectorOccuranceFilters";

const WHO_REPORTING_PAGE =
    "https://www.who.int/teams/global-malaria-programme/prevention/vector-control/global-databases-on-invasive-mosquito-vector-species";

type ReportSentence = Readonly<{ text: string | null; genus: string | null; href: string | null }>;

/** The sentence inviting users to report invasive species, read through its link, on the map of the disease. */
function readReportSentence(disease: string, language: Language, linkText: string): ReportSentence | undefined {
    const actions = [setThemeAction(INVASIVE_THEME), setInvasiveDisease(disease)];

    return readRendered(<VectorOccuranceFilters />, { actions, language }, container => {
        const link = findLinkByText(container, linkText);
        const sentence = link?.parentElement;

        return link && sentence
            ? {
                  text: sentence.textContent,
                  genus: sentence.querySelector("i")?.textContent ?? null,
                  href: link.getAttribute("href"),
              }
            : undefined;
    });
}

describe("VectorOccuranceFilters", () => {
    describe("the sentence inviting users to report invasive species", () => {
        const cases = [
            {
                language: "en",
                disease: MALARIA,
                genus: ANOPHELES,
                linkText: REPORTING_FORM_ENGLISH,
                text: "If you have detected invasive Anopheles vector species please report to us through the reporting form",
            },
            {
                language: "en",
                disease: DENGUE,
                genus: AEDES,
                linkText: REPORTING_FORM_ENGLISH,
                text: "If you have detected invasive Aedes vector species please report to us through the reporting form",
            },
            {
                language: "es",
                disease: DENGUE,
                genus: AEDES,
                linkText: "formulario de reporte",
                text: "Si ha detectado especies invasoras de vectores de Aedes, infórmenos a través del formulario de reporte",
            },
            {
                language: "fr",
                disease: DENGUE,
                genus: AEDES,
                linkText: "formulaire de rapport",
                text: "Si vous avez détecté une espèce invasive vecteur Aedes, veuillez nous en informer via le formulaire de rapport",
            },
        ] as const;

        cases.forEach(({ language, disease, genus, linkText, text }) => {
            it(`names ${genus} in italics for ${disease}, in ${language}, and links to the WHO reporting page`, () => {
                expect(readReportSentence(disease, language, linkText)).toEqual({
                    text,
                    genus,
                    href: WHO_REPORTING_PAGE,
                });
            });
        });

        it("is hidden for a disease with no genus declared", () => {
            expect(readReportSentence(DISEASE_WITHOUT_VECTOR_GENUS, "en", REPORTING_FORM_ENGLISH)).toBeUndefined();
        });
    });
});
