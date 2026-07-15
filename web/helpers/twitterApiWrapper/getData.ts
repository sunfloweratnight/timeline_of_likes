import { MethodEnum } from "../../enums/methodEnum.ts";

export async function getData(
  endpointUrl: string,
  method: MethodEnum,
  headers: Headers,
  params?: URLSearchParams,
  body?: URLSearchParams
) {
  try {
    const completeUrl = params ? endpointUrl + params : endpointUrl;
    const response = await fetch(completeUrl, {
      method: method,
      headers,
      body: body,
    });

    if (!response.ok) {
      throw new Error("Bad response from twitter server", {
        cause: response,
      });
    }

    const jsonData = await response.json();
    return jsonData;
  } catch (error) {
    throw new Error(`Error fetching user data: ${error}`);
  }
}
