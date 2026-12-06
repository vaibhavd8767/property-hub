import { describe, it, expect, afterEach } from "vitest";

import MockAdapter from "axios-mock-adapter";

import api, { getProperties } from "./api";

const mock = new MockAdapter(api);

describe("Property API Tests", () => {

    afterEach(() => {
        mock.reset();
    });

    it("should fetch all properties", async () => {

        const sample = [
            {
                id: 2,
                title: "2 BHK Flat",
                city: "Pune",
                property_type: "FLAT"
            }
        ];

        mock.onGet("/properties/").reply(200, sample);

        const result = await getProperties();

        expect(result).toHaveLength(1);

        expect(result[0].title).toBe("2 BHK Flat");

    });

    it("should handle empty property list", async () => {

        mock.onGet("/properties/").reply(200, []);

        const result = await getProperties();

        expect(result).toHaveLength(0);

    });

    it("should handle server error", async () => {

        mock.onGet("/properties/").reply(500);

        await expect(getProperties()).rejects.toThrow();

    });

});