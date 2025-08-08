import { Fulfillment } from "gpc-shared-types";
import { format } from "date-fns";
import React from "react";
import caretDownSvg from "../assets/caret-down.svg";
import caretUpSvg from "../assets/caret-up.svg";
import Box from "./Box";
import InvertBox from "./InvertBox";
import LineItemDetail from "./LineItemDetail";
import ProductLine from "./ProductLine";
import ShipmentProgress from "./ShipmentProgress";

export type FulfillmentDetail = Fulfillment & {
  fulfillmentIndex: number;
  numberOfFulfillments: number;
};

export const FulfillmentDetail = ({
  items,
  fulfillmentIndex,
  numberOfFulfillments,
  courierName,
  trackingUrl,
  trackingNumber,
  trackingEvents,
  shipmentStatus,
}: FulfillmentDetail) => {
  const [trackingExpanded, setTrackingExpanded] =
    React.useState<boolean>(false);

  let shouldShipped = false;
  let shouldDelivered = false;

  if (shipmentStatus === "delivered") {
    shouldShipped = true;
    shouldDelivered = true;
  }

  if (
    [
      "attempted_delivery",
      "in_transit",
      "ready_for_pickup",
      "confirmed",
      "out_for_delivery",
    ].includes(shipmentStatus || "")
  ) {
    shouldShipped = true;
  }

  return (
    <div className="gpc-returns__fulfillment-detail">
      <InvertBox>
        <div className="box__header">
          <div className="box__header-item">
            <h4 className="shipment-line__count">
              Shipment {fulfillmentIndex} of {numberOfFulfillments}
            </h4>
            <div className="courier-details">
              <p className="courier-name">
                {courierName}:{" "}
                <a
                  href={trackingUrl}
                  target="_blank"
                  className="courier-tracking-link"
                >
                  {trackingNumber}
                </a>
              </p>
            </div>
          </div>
          <div className="box__header-item grow">
            <ShipmentProgress
              shouldDelivered={shouldDelivered}
              shouldShipped={shouldShipped}
            />
          </div>
        </div>
        <div className="box__body">
          <div className="item-list">
            {items.map((item) => (
              <ProductLine {...item} key={item.id} />
            ))}
          </div>

          <Box>
            <div
              className="expand-handler"
              onClick={() => setTrackingExpanded(!trackingExpanded)}
            >
              Tracking Detail
              {trackingExpanded ? (
                <img src={caretUpSvg} />
              ) : (
                <img src={caretDownSvg} />
              )}
            </div>
            {trackingExpanded && (
              <div className="tracking-details">
                <p className="courier-name">Prepare items for shipping</p>
                {items.map((fulfillmentItem) => (
                  <LineItemDetail
                    {...fulfillmentItem}
                    key={fulfillmentItem.id}
                  />
                ))}
                <p className="courier-name">{courierName}</p>
                <a
                  href={trackingUrl}
                  target="_blank"
                  className="courier-tracking-link"
                >
                  {trackingNumber}
                </a>
                <table className="event-table">
                  <tbody>
                    {trackingEvents.map((event, index) => (
                      <tr key={String(index)}>
                        <td>
                          <span className="event-date">
                            {format(new Date(event.createdAt), "d MMMM yyyy")}
                          </span>
                          <span className="event-time">
                            {format(new Date(event.createdAt), "h:mm a")}
                          </span>
                        </td>
                        <td className="event-description">
                          <span className="event-message">{event.message}</span>
                          <span className="event-location">
                            {event.location}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Box>
        </div>
      </InvertBox>
    </div>
  );
};

export default FulfillmentDetail;
