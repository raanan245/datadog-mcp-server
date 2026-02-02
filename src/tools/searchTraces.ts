import { client } from "@datadog/datadog-api-client";

let configuration: any;

export const searchTraces = {
  initialize: () => {
    const configOpts = {
      authMethods: {
        apiKeyAuth: process.env.DD_API_KEY,
        appKeyAuth: process.env.DD_APP_KEY
      }
    };

    configuration = client.createConfiguration(configOpts);

    if (process.env.DD_SITE) {
      configuration.setServerVariables({
        site: process.env.DD_SITE
      });
    }
  },

  execute: async (params: any) => {
    try {
      const { filter, sort, page, limit } = params;
      const apiKey = process.env.DD_API_KEY;
      const appKey = process.env.DD_APP_KEY;

      if (!apiKey || !appKey) {
        throw new Error("API Key and App Key are required");
      }

      const site = process.env.DD_SITE || "datadoghq.com";
      const apiUrl = `https://api.${site}/api/v2/spans/events/search`;

      const headers = {
        "Content-Type": "application/json",
        "DD-API-KEY": apiKey,
        "DD-APPLICATION-KEY": appKey
      };

      const body = {
        data: {
          type: "search_request",
          attributes: {
            filter: filter,
            sort: sort,
            page: page || { limit: limit || 10 }
          }
        }
      };

      const response = await fetch(apiUrl, {
        method: "POST",
        headers: headers,
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        throw {
          status: response.status,
          message: await response.text()
        };
      }

      const data = await response.json();
      return data;
    } catch (error: any) {
      if (error.status === 403) {
        console.error(
          "Authorization failed (403 Forbidden): Check that your API key and Application key are valid and have sufficient permissions to access APM."
        );
        throw new Error(
          "Datadog API authorization failed. Please verify your API and Application keys have the correct permissions."
        );
      } else {
        console.error("Error searching traces:", error);
        throw error;
      }
    }
  }
};
