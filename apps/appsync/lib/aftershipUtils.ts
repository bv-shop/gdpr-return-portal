import fetch from "node-fetch";
import { keyBy } from "lodash";
import { AftershipTracking } from "gpc-shared-types";

export const getTracking = async (orderTrackingNumbers: string[]) => {
  // Get tracking data from Aftership
  const aftershipUrl = `https://api.aftership.com/v4/trackings?tracking_numbers=${orderTrackingNumbers.join(
    ","
  )}`;

  const aftershipHeaders = {
    "as-api-key": process.env.AFTERSHIP_API_KEY || "",
  };

  let eventsByTrackingNumber = {} as { [key: string]: AftershipTracking };

  if (aftershipHeaders["as-api-key"]) {
    try {
      const aftershipResponse = await fetch(aftershipUrl, {
        headers: aftershipHeaders,
      });

      const aftershipData = (await aftershipResponse.json()) as any;

      console.log("aftershipData", JSON.stringify(aftershipData));

      const trackingData = aftershipData.data.trackings;

      eventsByTrackingNumber = keyBy(trackingData, "tracking_number");

      console.log(
        "eventsByTrackingNumber",
        JSON.stringify(eventsByTrackingNumber)
      );

      return eventsByTrackingNumber;
    } catch (error) {
      console.error("Error while fetching tracking data", error);
    }
  } else {
    console.log("No Aftership API key provided");
  }

  return {};
};
